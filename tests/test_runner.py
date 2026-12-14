import json

from albench.cache import ResponseCache
from albench.client import MockClient
from albench.commands import MOCK
from albench.runner import RunOptions, run_benchmark


def _run(cfg, data_root, writing_root, tmp_path, clients):
    cfg.judge = MOCK

    def factory(model, endpoints):
        clients.append(MockClient(model))
        return clients[-1]

    opts = RunOptions(
        tasks=["afrimmlu", "afrixnli", "afrimgsm", "belebele", "masakhanews", "afrisenti", "masakhaner", "flores", "writing"],
        langs=["yo"], out=tmp_path / "out", data_root=data_root, writing_root=writing_root,
        cache=ResponseCache(tmp_path / "cache"), log=lambda _: None,
    )
    return run_benchmark(cfg, [MOCK], opts, client_factory=factory)


def test_run_scores_every_task_and_writes_items(cfg, data_root, writing_root, tmp_path):
    rows = _run(cfg, data_root, writing_root, tmp_path, [])
    by_key = {(r["task"], r["metric"]): r for r in rows}
    assert by_key[("belebele", "accuracy")]["value"] == 1.0          # mock answers B, the reference is B
    assert by_key[("afrimgsm", "accuracy")]["value"] == 0.0          # mock echoes 16, the answer is 13
    assert by_key[("flores", "chrf++_en-xx")]["n"] == 1
    assert by_key[("writing", "native_prompt_share")]["value"] == 0.5
    assert by_key[("judge", "fluency")]["value"] == 3.0
    records = (tmp_path / "out" / "items" / "mock" / "writing_yo.jsonl").read_text().splitlines()
    assert json.loads(records[0])["checks"]["citations"] == ["John 3:16"]


def test_rerun_is_served_from_cache_without_calls(cfg, data_root, writing_root, tmp_path):
    first_clients, second_clients = [], []
    first = _run(cfg, data_root, writing_root, tmp_path, first_clients)
    second = _run(cfg, data_root, writing_root, tmp_path, second_clients)
    assert sum(c.calls for c in first_clients) > 0
    assert sum(c.calls for c in second_clients) == 0
    assert first == second


def test_missing_dataset_is_skipped_not_fatal(cfg, writing_root, tmp_path):
    rows = _run(cfg, tmp_path / "empty", writing_root, tmp_path, [])
    assert {r["task"] for r in rows} == {"writing", "judge"}


def test_run_records_usage_and_no_answer_and_scores_new_tasks(cfg, data_root, writing_root, tmp_path):
    rows = _run(cfg, data_root, writing_root, tmp_path, [])
    by_key = {(r["model"], r["task"], r["metric"]): r for r in rows}
    assert by_key[("mock", "masakhanews", "accuracy")]["value"] == 0.5     # mock answers B; references D and B
    assert by_key[("mock", "afrisenti", "accuracy")]["value"] == 0.0       # references A and C
    assert by_key[("mock", "masakhaner", "f1")]["value"] == 0.0            # mock lists no entities
    assert by_key[("mock", "afrimmlu", "no_answer_rate")]["value"] == 0.0
    assert by_key[("mock", "afrimmlu", "output_tokens")]["value"] > 0
    assert ("judge:mock", "judge", "cost_usd") in by_key
    record = json.loads((tmp_path / "out" / "items" / "mock" / "afrimmlu_yo.jsonl").read_text().splitlines()[0])
    assert record["no_answer"] is False and record["usage"]["finish_reason"] == "stop"
    assert record["outcome"] in ("correct", "wrong")


def test_cut_off_reply_is_no_answer_not_wrong(cfg, data_root, writing_root, tmp_path):
    from albench.client import Completion

    class CutOff(MockClient):
        def complete(self, messages, max_tokens, temperature):
            self.calls += 1
            return Completion("", 10, max_tokens, "length", max_tokens)

    cfg.judge = MOCK
    opts = RunOptions(tasks=["belebele"], langs=["yo"], out=tmp_path / "out", data_root=data_root,
                      writing_root=writing_root, cache=ResponseCache(tmp_path / "cache"), log=lambda _: None)
    rows = run_benchmark(cfg, [MOCK], opts, client_factory=lambda m, e: CutOff(m))
    by_metric = {r["metric"]: r["value"] for r in rows}
    assert by_metric["accuracy"] == 0.0 and by_metric["no_answer_rate"] == 1.0
    assert by_metric["reasoning_tokens"] == cfg.max_tokens_for("belebele")
    record = json.loads((tmp_path / "out" / "items" / "mock" / "belebele_yo.jsonl").read_text())
    assert record["outcome"] == "no_answer"


def test_requests_run_in_parallel_but_answers_keep_item_order(cfg, data_root, writing_root, tmp_path):
    import threading
    import time

    from albench.client import Completion
    from albench.config import Model
    from albench.runner import ask_all
    from albench.tasks.base import Item

    class Slow:
        def __init__(self):
            self.live = self.peak = 0
            self.lock = threading.Lock()

        def complete(self, messages, max_tokens, temperature):
            with self.lock:
                self.live += 1
                self.peak = max(self.peak, self.live)
            time.sleep(0.02)
            with self.lock:
                self.live -= 1
            return Completion(messages[0]["content"], 1, 1, "stop")

    items = [Item("afrimmlu", "yo", str(n), f"q{n}") for n in range(12)]
    opts = RunOptions(tasks=[], langs=[], out=tmp_path, cache=ResponseCache(tmp_path / "c"), workers=4)
    remote, local = Slow(), Slow()
    answers = ask_all(remote, Model("r", "openrouter", "x/r", 0, 0, True), items, cfg, opts)
    assert [a.text for a in answers] == [f"q{n}" for n in range(12)]
    assert remote.peak == 4
    ask_all(local, Model("l", "local", "l", 0, 0, True), items, cfg, opts)
    assert local.peak == 1


def test_a_model_that_errors_is_recorded_and_the_others_still_run(cfg, data_root, writing_root, tmp_path):
    from dataclasses import replace

    broken = replace(MOCK, name="broken")

    class Failing(MockClient):
        def complete(self, messages, max_tokens, temperature):
            raise RuntimeError("broken: HTTP 400 thinking must be enabled")

    def factory(model, endpoints):
        return Failing(model) if model.name == "broken" else MockClient(model)

    cfg.judge = MOCK
    opts = RunOptions(tasks=["belebele"], langs=["yo"], out=tmp_path / "out", data_root=data_root,
                      writing_root=writing_root, cache=ResponseCache(tmp_path / "cache"), log=lambda _: None)
    rows = run_benchmark(cfg, [broken, MOCK], opts, client_factory=factory)
    assert {r["model"] for r in rows} == {"mock"}
    assert "HTTP 400" in opts.failed["broken"]


def test_with_a_holdout_key_each_part_is_scored_apart(cfg, data_root, writing_root, tmp_path):
    cfg.holdout_salt = "key"
    rows = _run(cfg, data_root, writing_root, tmp_path, [])
    combined = {(r["task"], r["metric"]): r["n"] for r in rows}
    for task, metric in (("belebele", "accuracy"), ("judge", "fluency")):
        parts = [combined.get((f"{task}:{split}", metric), 0) for split in ("public", "heldout")]
        assert sum(parts) == combined[(task, metric)]


def test_without_a_holdout_key_no_split_rows_are_written(cfg, data_root, writing_root, tmp_path):
    cfg.holdout_salt = ""
    rows = _run(cfg, data_root, writing_root, tmp_path, [])
    assert not [r for r in rows if ":" in r["task"]]
