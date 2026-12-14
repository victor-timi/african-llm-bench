import json

import pytest

from albench.batch import BatchApi, BatchError
from albench.batch_prefill import prefill
from albench.cache import ResponseCache, item_key
from albench.client import MockClient, chat_payload
from albench.commands import MOCK
from albench.config import Model
from albench.estimate import estimate_model
from albench.runner import RunOptions, planned_items, run_benchmark
from albench.spend import Budget

BATCHED = Model("bm", "openrouter", "x/batched", 1.0, 2.0, True, batch=True)
PLAIN = Model("pm", "openrouter", "x/plain", 1.0, 2.0, True)


class FakeOpenRouter:
    """Answers the batch endpoints in memory; the request with custom_id "1" fails."""

    def __init__(self, polls_before_done=1, page_size=None):
        self.submitted = []
        self.polls_left = polls_before_done
        self.page_size = page_size

    def __call__(self, method, url, body):
        if method == "POST":
            self.submitted.append(body)
            return 202, {"id": f"b{len(self.submitted)}", "status": "validating"}
        batch_id = url.split("/batches/")[1].split("/")[0].split("?")[0]
        requests = self.submitted[int(batch_id[1:]) - 1]["requests"]
        if "/results" not in url:
            if self.polls_left:
                self.polls_left -= 1
                return 200, {"status": "in_progress", "request_counts": {"total": len(requests), "completed": 0}}
            return 200, {"status": "completed"}
        rows = [self._row(r) for r in requests]
        start = int(url.split("cursor=")[1]) if "cursor=" in url else 0
        size = self.page_size or len(rows)
        page = rows[start:start + size]
        more = start + size < len(rows)
        return 200, {"object": "list", "data": page, "has_more": more, "next_cursor": str(start + size) if more else None}

    @staticmethod
    def _row(request):
        if request["custom_id"] == "1":
            return {"custom_id": "1", "response": None, "error": {"message": "provider error"}}
        body = {"choices": [{"message": {"content": "Answer: B"}, "finish_reason": "stop"}],
                "usage": {"prompt_tokens": 50, "completion_tokens": 4, "completion_tokens_details": {"reasoning_tokens": 2}}}
        return {"custom_id": request["custom_id"], "response": {"status_code": 200, "body": body}, "error": None}


def _opts(data_root, writing_root, tmp_path, tasks=("afrimmlu",)):
    return RunOptions(tasks=list(tasks), langs=["yo"], out=tmp_path / "out", data_root=data_root,
                      writing_root=writing_root, cache=ResponseCache(tmp_path / "cache"), log=lambda _: None)


def _api(cfg, fake):
    return BatchApi(cfg.endpoints["openrouter"], transport=fake, sleep=lambda _: None)


def test_batch_answers_land_in_the_cache_and_failures_are_left_for_the_run(cfg, data_root, writing_root, tmp_path):
    fake = FakeOpenRouter()
    opts = _opts(data_root, writing_root, tmp_path)
    prefill(cfg, [BATCHED], opts, _api(cfg, fake))
    items = [i for _, _, found in planned_items(cfg, opts) for i in found]
    sent = fake.submitted[0]
    assert list(sent) == ["endpoint", "model", "completion_window", "requests"]
    assert sent["requests"][0]["body"] == chat_payload(BATCHED, items[0].messages, cfg.max_tokens_for("afrimmlu"), cfg.temperature)
    cached = [opts.cache.get("bm", i.task, i.lang, i.item_id, item_key(cfg, BATCHED, i)) for i in items]
    assert cached[0].text == "Answer: B" and cached[0].reasoning_tokens == 2
    assert cached[1] is None

    clients = []
    run_benchmark(cfg, [BATCHED], opts, client_factory=lambda m, e: clients.append(MockClient(m)) or clients[-1])
    assert clients[0].calls == 1


def test_models_without_a_batch_variant_are_not_batched(cfg, data_root, writing_root, tmp_path):
    fake = FakeOpenRouter()
    prefill(cfg, [PLAIN], _opts(data_root, writing_root, tmp_path), _api(cfg, fake))
    assert fake.submitted == []


def test_cached_items_are_never_sent_again(cfg, data_root, writing_root, tmp_path):
    opts = _opts(data_root, writing_root, tmp_path)
    prefill(cfg, [BATCHED], opts, _api(cfg, FakeOpenRouter()))
    again = FakeOpenRouter()
    prefill(cfg, [BATCHED], opts, _api(cfg, again))
    assert [len(b["requests"]) for b in again.submitted] == [1]


def test_results_are_read_across_every_page(cfg):
    fake = FakeOpenRouter(polls_before_done=0, page_size=2)
    api = _api(cfg, fake)
    batch_id = api.submit("x/batched", [{"custom_id": str(n), "body": {}} for n in range(5)])
    assert api.wait(batch_id, lambda _: None)["status"] == "completed"
    assert [r["custom_id"] for r in api.results(batch_id)] == ["0", "1", "2", "3", "4"]


def test_judge_is_batched_over_cached_writing_answers(cfg, data_root, writing_root, tmp_path):
    cfg.judge = Model("judge", "openrouter", "x/judge", 1.0, 1.0, True, batch=True)
    fake = FakeOpenRouter(polls_before_done=0)
    prefill(cfg, [BATCHED], _opts(data_root, writing_root, tmp_path, tasks=("writing",)), _api(cfg, fake))
    assert [b["model"] for b in fake.submitted] == ["x/batched", "x/judge"]
    judged = fake.submitted[1]["requests"][0]["body"]["messages"][0]["content"]
    assert "Answer: B" in judged


def test_a_rejected_submit_is_a_named_error(cfg):
    api = BatchApi(cfg.endpoints["openrouter"], transport=lambda *_: (413, {"error": {"message": "too many requests"}}))
    with pytest.raises(BatchError, match="HTTP 413"):
        api.submit("x/batched", [])


def test_batch_estimate_is_half_price_for_batch_models_only(cfg, data_root, writing_root):
    roots = {"data_root": data_root, "writing_root": writing_root}
    full = estimate_model(cfg, BATCHED, ["afrimmlu"], ["yo"], None, **roots).cost
    half = estimate_model(cfg, BATCHED, ["afrimmlu"], ["yo"], None, batch=True, **roots).cost
    plain = estimate_model(cfg, PLAIN, ["afrimmlu"], ["yo"], None, batch=True, **roots).cost
    assert half == pytest.approx(full / 2)
    assert plain == pytest.approx(full)


def test_mock_model_never_batches():
    assert MOCK.batch is False
    assert json.dumps(chat_payload(MOCK, [], 1, 0.0))


def test_each_model_is_collected_before_the_next_is_sent_so_holds_never_stack(cfg, data_root, writing_root, tmp_path):
    calls = []
    fake = FakeOpenRouter(polls_before_done=0)

    def spy(method, url, body):
        calls.append(method)
        return fake(method, url, body)

    other = Model("bm2", "openrouter", "x/batched-2", 1.0, 2.0, True, batch=True)
    prefill(cfg, [BATCHED, other], _opts(data_root, writing_root, tmp_path), _api(cfg, spy))
    second_send = [i for i, m in enumerate(calls) if m == "POST"][1]
    assert "GET" in calls[1:second_send]


def test_a_batch_that_errors_while_waiting_leaves_the_rest_running(cfg, data_root, writing_root, tmp_path):
    fake = FakeOpenRouter(polls_before_done=0)

    def flaky(method, url, body):
        if method == "GET" and "/batches/b1" in url and "/results" not in url:
            return 500, {"error": {"message": "upstream down"}}
        return fake(method, url, body)

    other = Model("bm2", "openrouter", "x/batched-2", 1.0, 2.0, True, batch=True)
    opts = _opts(data_root, writing_root, tmp_path)
    prefill(cfg, [BATCHED, other], opts, _api(cfg, flaky))
    item = next(i for _, _, found in planned_items(cfg, opts) for i in found)
    assert opts.cache.get("bm2", item.task, item.lang, item.item_id, item_key(cfg, other, item)) is not None
    assert opts.cache.get("bm", item.task, item.lang, item.item_id, item_key(cfg, BATCHED, item)) is None


def test_no_batch_is_sent_when_its_hold_would_pass_the_cap(cfg, data_root, writing_root, tmp_path):
    fake = FakeOpenRouter()
    opts = RunOptions(tasks=["afrimmlu"], langs=["yo"], out=tmp_path / "out", data_root=data_root, writing_root=writing_root,
                      cache=ResponseCache(tmp_path / "cache"), log=lambda _: None, judge=False,
                      budget=Budget(0.000001, lambda: 0.0, log=lambda _: None))
    prefill(cfg, [BATCHED], opts, _api(cfg, fake))
    assert fake.submitted == []


def test_the_cap_stops_later_pieces_but_keeps_answers_already_sent(cfg, data_root, writing_root, tmp_path, monkeypatch):
    import albench.batch_prefill as bp
    monkeypatch.setattr(bp, "PIECE", 1)
    fake = FakeOpenRouter(polls_before_done=0)
    opts = _opts(data_root, writing_root, tmp_path)
    opts.judge = False
    allowed = {"pieces": 1}

    def usage():
        return 0.0 if len(fake.submitted) < allowed["pieces"] else 100.0

    opts.budget = Budget(1.0, usage, log=lambda _: None)
    prefill(cfg, [BATCHED], opts, _api(cfg, fake))
    assert len(fake.submitted) == 1
    cached = list((tmp_path / "cache" / "bm").rglob("*.json"))
    assert len(cached) == 1


def test_a_network_timeout_comes_back_as_an_error_status_not_a_crash(monkeypatch):
    import urllib.request
    from albench.batch import urllib_transport

    def slow(*_a, **_k):
        raise TimeoutError("The read operation timed out")

    monkeypatch.setattr(urllib.request, "urlopen", slow)
    status, body = urllib_transport("k")("GET", "https://example.invalid/batches/b1", None)
    assert status == 599 and "timed out" in body["error"]["message"]
