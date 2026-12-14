"""Runs models over tasks, caching every response, and scores the results."""
import json
from concurrent.futures import ThreadPoolExecutor
from collections.abc import Callable
from dataclasses import dataclass, field
from pathlib import Path

from albench.cache import ResponseCache, item_key
from albench.client import Completion, make_client
from albench.config import BenchConfig, Model
from albench.datasets.download import RAW_DIR
from albench.datasets.readers import DatasetMissing
from albench.holdout import split_records, tag_split
from albench.judge import judge_item, parse_judgement
from albench.scoring import task_scores
from albench.scoring.bibleref import load_books
from albench.scoring.usage import is_no_answer, usage_record, usage_rows
from albench.scoring.writing_checks import check_answer
from albench.spend import Budget, BudgetReached, cost_per_answer, unlimited
from albench.tasks.base import Item
from albench.tasks.registry import build_items, task_languages
from albench.tasks.writing import WRITING_DIR


@dataclass
class RunOptions:
    tasks: list[str]
    langs: list[str]
    out: Path
    limit: int | None = None
    judge: bool = True
    data_root: Path = RAW_DIR
    writing_root: Path = WRITING_DIR
    cache: ResponseCache = field(default_factory=ResponseCache)
    langid_profiles: dict | None = None
    log: Callable[[str], None] = print
    # Requests in flight at once per model; a local server gets one at a time.
    workers: int = 8
    # Models that stopped with an error, name to message; their partial scores are left out.
    failed: dict[str, str] = field(default_factory=dict)
    budget: Budget = field(default_factory=unlimited)
    # Why the run stopped early, when the spending cap stopped it.
    stopped: str = ""


def ask(client, model: Model, item: Item, cfg: BenchConfig, cache: ResponseCache) -> Completion:
    key = item_key(cfg, model, item)
    cached = cache.get(model.name, item.task, item.lang, item.item_id, key)
    if cached is not None:
        return cached
    completion = client.complete(item.messages, cfg.max_tokens_for(item.task), cfg.temperature)
    cache.put(model.name, item.task, item.lang, item.item_id, key, completion)
    return completion


def _record(item: Item, completion: Completion) -> dict:
    return {
        "item_id": item.item_id, "output": completion.text, "reference": item.reference, "meta": item.meta,
        "no_answer": is_no_answer(completion), "usage": usage_record(completion),
    }


def ask_all(client, model: Model, items: list[Item], cfg: BenchConfig, opts: RunOptions) -> list[Completion]:
    """Answers in item order, with several requests in flight; each answer is cached as it arrives."""
    workers = 1 if model.endpoint == "local" else max(1, opts.workers)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        return list(pool.map(lambda item: ask(client, model, item, cfg, opts.cache), items))


def _records(client, model: Model, items: list[Item], cfg: BenchConfig, opts: RunOptions) -> list[dict]:
    return [_record(item, c) for item, c in zip(items, ask_all(client, model, items, cfg, opts))]


def judge_name(cfg: BenchConfig) -> str:
    """Judge usage is reported under its own name so it never adds to a judged model's cost."""
    return f"judge:{cfg.judge.name}"


def _judge(judge_client, cfg: BenchConfig, model: Model, lang: str, records: list[dict], opts: RunOptions) -> list[dict]:
    items = [judge_item(model.name, lang, r["item_id"], r["meta"]["question_en"], r["output"]) for r in records]
    calls = [_record(i, c) for i, c in zip(items, ask_all(judge_client, cfg.judge, items, cfg, opts))]
    judgements = []
    for r, call in zip(records, calls):
        r["judge"] = parse_judgement(call["output"])
        judgements.append(r["judge"])
    rows = task_scores.score_judge(model.name, lang, judgements)
    for split, part in split_records("writing", records, cfg.holdout_salt).items():
        rows += tag_split(task_scores.score_judge(model.name, lang, [r["judge"] for r in part]), split)
    return rows + usage_rows(judge_name(cfg), cfg.judge, "judge", lang, calls)


def _score(model: Model, task: str, lang: str, records: list[dict], opts: RunOptions, books: dict) -> list[dict]:
    if task == "flores":
        return task_scores.score_translation(model.name, lang, records)
    if task == "masakhaner":
        return task_scores.score_ner(model.name, lang, records)
    if task == "writing":
        for r in records:
            r["checks"] = check_answer(r["output"], lang, opts.langid_profiles, books, r["meta"].get("category", ""))
        return task_scores.score_writing(model.name, lang, records)
    return task_scores.score_knowledge(model.name, task, lang, records)


def _save_records(out: Path, model: Model, task: str, lang: str, records: list[dict]) -> None:
    path = out / "items" / model.name / f"{task}_{lang}.jsonl"
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        for r in records:
            f.write(json.dumps(r, ensure_ascii=False) + "\n")


def planned_items(cfg: BenchConfig, opts: RunOptions):
    """Every (task, lang, items) the run covers, skipping datasets that are not downloaded."""
    for task in opts.tasks:
        for lang in [code for code in opts.langs if code in task_languages(task)]:
            try:
                yield task, lang, build_items(task, lang, opts.limit, opts.data_root, opts.writing_root, cfg.sample_seed)
            except DatasetMissing as err:
                opts.log(f"skip {task}/{lang}: {err}")


def run_benchmark(cfg: BenchConfig, models: list[Model], opts: RunOptions, client_factory=make_client) -> list[dict]:
    books = load_books()
    judge_client = client_factory(cfg.judge, cfg.endpoints) if opts.judge and "writing" in opts.tasks else None
    rows: list[dict] = []
    for model in models:
        try:
            rows += _run_model(cfg, model, opts, client_factory, judge_client, books)
        except BudgetReached as err:
            opts.stopped = str(err)
            opts.log(f"STOPPED by the spending cap, {model.name} and later models left out: {err}")
            break
        except (RuntimeError, OSError) as err:
            opts.failed[model.name] = str(err)[:500]
            opts.log(f"{model.name} FAILED, skipped, the other models carry on: {str(err)[:300]}")
    return rows


def _run_model(cfg: BenchConfig, model: Model, opts: RunOptions, client_factory, judge_client, books) -> list[dict]:
    """Every task and language for one model; answers already received stay in the cache if it stops part way."""
    client = client_factory(model, cfg.endpoints)
    rows: list[dict] = []
    per_answer = cost_per_answer(model, opts.cache)
    for task, lang, items in planned_items(cfg, opts):
        new = sum(1 for i in items if opts.cache.get(model.name, task, lang, i.item_id, item_key(cfg, model, i)) is None)
        if new:
            opts.budget.check(f"{model.name} {task}/{lang}", new * per_answer)
        records = _records(client, model, items, cfg, opts)
        rows += _score(model, task, lang, records, opts, books)
        for split, part in split_records(task, records, cfg.holdout_salt).items():
            rows += tag_split(_score(model, task, lang, part, opts, books), split) if part else []
        rows += usage_rows(model.name, model, task, lang, records)
        if judge_client and task == "writing":
            rows += _judge(judge_client, cfg, model, lang, records, opts)
        _save_records(opts.out, model, task, lang, records)
        opts.log(f"{model.name} {task}/{lang}: {len(records)} items")
    return rows
