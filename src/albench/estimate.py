"""Estimates tokens and dollar cost per model before any paid call."""
from dataclasses import dataclass, field

from albench.cache import ResponseCache, item_key
from albench.config import BenchConfig, Model
from albench.datasets.readers import DatasetMissing
from albench.judge import RUBRIC
from albench.scoring.usage import price
from albench.tasks.registry import build_items, task_languages

# Average prompt length in characters assumed for a dataset that is not downloaded yet.
FALLBACK_PROMPT_CHARS = 400


@dataclass
class Estimate:
    name: str
    items: int = 0
    cached: int = 0
    input_tokens: int = 0
    output_tokens: int = 0
    cost: float = 0.0
    confirmed: bool = False
    fallback_tasks: set = field(default_factory=set)
    thinking_unmeasured: bool = False


BATCH_PRICE = 0.5


def discount(model: Model, batch: bool) -> float:
    """Batched models cost about half the normal per-token price."""
    return BATCH_PRICE if batch and model.batch else 1.0


def thinks(model: Model) -> bool:
    """True unless the config switches thinking off for this model."""
    r = model.reasoning
    return bool(r) and r.get("enabled", True) is not False and r.get("effort") != "none"


def estimate_model(cfg: BenchConfig, model: Model, tasks: list[str], langs: list[str], limit: int | None,
                   cache: ResponseCache | None = None, batch: bool = False, **roots) -> Estimate:
    est = Estimate(model.name, confirmed=model.confirmed)
    est.thinking_unmeasured = thinks(model) and not model.reasoning_tokens_per_item
    for task in tasks:
        per_item_out = cfg.expected_output_tokens.get(task, cfg.max_tokens_for(task)) + model.reasoning_tokens_per_item
        for lang in [c for c in langs if c in task_languages(task)]:
            cpt = cfg.chars_per_token.get(lang, 3.0)
            try:
                items = build_items(task, lang, limit, seed=cfg.sample_seed, **roots)
            except DatasetMissing:
                items = None
                est.fallback_tasks.add(task)
            if items is None:
                count = cfg.fallback_items.get(task, 0)
                count = min(count, limit) if limit else count
                est.items += count
                est.input_tokens += int(count * FALLBACK_PROMPT_CHARS / cpt)
                est.output_tokens += count * per_item_out
                continue
            for item in items:
                est.items += 1
                key = item_key(cfg, model, item)
                if cache and cache.get(model.name, task, lang, item.item_id, key):
                    est.cached += 1
                    continue
                est.input_tokens += int(len(item.prompt) / cpt)
                est.output_tokens += per_item_out
    est.cost = price(model, est.input_tokens, est.output_tokens) * discount(model, batch)
    return est


def estimate_judge(cfg: BenchConfig, n_models: int, langs: list[str], limit: int | None, batch: bool = False) -> Estimate:
    """The judge reads one writing answer per model, question and language."""
    count = cfg.fallback_items.get("writing", 50)
    count = min(count, limit) if limit else count
    calls = n_models * count * len([c for c in langs if c in task_languages("writing")])
    answer_tokens = cfg.expected_output_tokens.get("writing", 400)
    input_tokens = calls * (len(RUBRIC) // 4 + 40 + answer_tokens)
    output_tokens = calls * (cfg.expected_output_tokens.get("judge", 120) + cfg.judge.reasoning_tokens_per_item)
    est = Estimate(f"judge: {cfg.judge.name}", calls, 0, input_tokens, output_tokens, confirmed=cfg.judge.confirmed)
    est.thinking_unmeasured = thinks(cfg.judge) and not cfg.judge.reasoning_tokens_per_item
    est.cost = price(cfg.judge, input_tokens, output_tokens) * discount(cfg.judge, batch)
    return est


def format_estimates(estimates: list[Estimate]) -> str:
    header = f"{'model':<28}{'items':>8}{'cached':>8}{'input tok':>12}{'output tok':>12}{'cost USD':>11}  prices"
    lines = [header, "-" * len(header)]
    for e in estimates:
        note = "confirmed" if e.confirmed else "UNCONFIRMED"
        if e.thinking_unmeasured:
            note += ", thinking tokens not counted"
        if e.fallback_tasks:
            note += f", default counts for {','.join(sorted(e.fallback_tasks))}"
        lines.append(f"{e.name:<28}{e.items:>8}{e.cached:>8}{e.input_tokens:>12,}{e.output_tokens:>12,}{e.cost:>11.2f}  {note}")
    total = sum(e.cost for e in estimates)
    lines += ["-" * len(header), f"{'total':<28}{'':>40}{total:>11.2f}"]
    return "\n".join(lines)
