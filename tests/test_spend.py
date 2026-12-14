import json

import pytest

from albench.cache import ResponseCache
from albench.client import MockClient
from albench.commands import MOCK
from albench.config import Model
from albench.runner import RunOptions, run_benchmark
from albench.spend import hold_cost, MARGIN, UNMEASURED_INPUT, UNMEASURED_OUTPUT, Budget, BudgetReached, cost_per_answer

PRICED = Model("pr", "openrouter", "x/priced", 1.0, 2.0, True)


def test_check_counts_spend_reserved_batches_and_the_next_step():
    budget = Budget(10.0, lambda: 6.0, log=lambda _: None)
    budget.check("fits", 3.9)
    budget.reserve(3.0)
    with pytest.raises(BudgetReached, match="pass the \\$10.00 cap"):
        budget.check("too much", 1.5)
    budget.release(3.0)
    budget.check("fits again", 1.5)


def test_cost_per_answer_uses_real_saved_answers_then_a_high_guess(tmp_path):
    cache = ResponseCache(tmp_path)
    path = tmp_path / "pr" / "afrimmlu" / "yo" / "1.json"
    path.parent.mkdir(parents=True)
    path.write_text(json.dumps({"prompt_hash": "k", "text": "B", "input_tokens": 1000, "output_tokens": 500}))
    assert cost_per_answer(PRICED, cache) == pytest.approx((1000 * 1.0 + 500 * 2.0) / 1e6 * MARGIN)
    assert cost_per_answer(PRICED, cache, 0.5) == pytest.approx((1000 + 1000) / 1e6 * 0.5 * MARGIN)
    unmeasured = Model("new", "openrouter", "x/new", 1.0, 2.0, True)
    assert cost_per_answer(unmeasured, cache) == pytest.approx((UNMEASURED_INPUT + UNMEASURED_OUTPUT * 2) / 1e6 * MARGIN)


def test_a_run_stops_before_a_step_that_would_pass_the_cap_and_keeps_finished_models(cfg, data_root, writing_root, tmp_path):
    cfg.judge = MOCK
    spent = {"usd": 0.0}
    cheap = Model("cheap", "mock", "mock", 0.0, 0.0, True)

    def factory(model, endpoints):
        if model.name == "pr":
            spent["usd"] = 3.999                    # the cheap model's answers have been billed by now
        return MockClient(model)

    opts = RunOptions(tasks=["belebele"], langs=["yo"], out=tmp_path / "out", data_root=data_root, writing_root=writing_root,
                      cache=ResponseCache(tmp_path / "cache"), log=lambda _: None,
                      budget=Budget(4.0, lambda: spent["usd"], log=lambda _: None))
    rows = run_benchmark(cfg, [cheap, PRICED], opts, client_factory=factory)
    assert {r["model"] for r in rows} == {"cheap"}
    assert "pr belebele/yo" in opts.stopped


def test_hold_cost_prices_every_request_at_its_full_output_limit(cfg):
    from albench.tasks.base import Item
    items = [Item("afrimmlu", "yo", "1", "x" * 300), Item("writing", "yo", "2", "y" * 300)]
    prompt = int(len(items[0].messages[-1]["content"]) / cfg.chars_per_token.get("yo", 3.0)) + 1
    expected = sum((prompt * 1.0 + cfg.max_tokens_for(i.task) * 2.0) / 1e6 for i in items) * 0.5
    assert hold_cost(cfg, PRICED, items, 0.5) == pytest.approx(expected, rel=0.05)


def test_cap_comes_from_the_private_env_when_the_config_has_none(monkeypatch):
    from albench.config import SPEND_CAP_ENV, _spend_cap
    monkeypatch.setenv(SPEND_CAP_ENV, "12.5")
    assert _spend_cap({}) == 12.5
    assert _spend_cap({"spend_cap_usd": 3}) == 3.0
    monkeypatch.delenv(SPEND_CAP_ENV)
    assert _spend_cap({}) is None


def test_a_paid_run_without_a_cap_is_refused(monkeypatch):
    from albench.commands import _budget
    from albench.config import load_config
    cfg = load_config()
    monkeypatch.setattr(cfg, "spend_cap_usd", None)
    with pytest.raises(SystemExit, match="no spending cap"):
        _budget(cfg, [PRICED])
