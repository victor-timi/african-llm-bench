import pytest

from albench.cache import ResponseCache, item_key
from albench.client import Completion
from albench.estimate import estimate_judge, estimate_model, format_estimates
from albench.tasks.registry import build_items


def test_cost_uses_prompt_length_and_per_million_prices(cfg, data_root, writing_root):
    model = cfg.model("paid")
    est = estimate_model(cfg, model, ["afrimmlu"], ["yo"], None, None, data_root=data_root, writing_root=writing_root)
    items = build_items("afrimmlu", "yo", data_root=data_root)
    expected_in = sum(int(len(i.prompt) / 2.0) for i in items)
    assert (est.items, est.input_tokens, est.output_tokens) == (2, expected_in, 20)
    assert est.cost == pytest.approx((expected_in * 2.0 + 20 * 10.0) / 1_000_000)


def test_cached_items_cost_nothing(cfg, data_root, writing_root, tmp_path):
    model = cfg.model("paid")
    cache = ResponseCache(tmp_path / "cache")
    for item in build_items("afrimmlu", "yo", data_root=data_root):
        key = item_key(cfg, model, item)
        cache.put(model.name, item.task, item.lang, item.item_id, key, Completion("A", 1, 1))
    est = estimate_model(cfg, model, ["afrimmlu"], ["yo"], None, cache, data_root=data_root, writing_root=writing_root)
    assert est.cached == 2 and est.cost == 0.0


def test_missing_dataset_falls_back_to_configured_counts(cfg, tmp_path, writing_root):
    est = estimate_model(cfg, cfg.model("paid"), ["afrimmlu"], ["yo"], 10, None,
                         data_root=tmp_path / "none", writing_root=writing_root)
    assert est.items == 10 and est.fallback_tasks == {"afrimmlu"}
    assert est.output_tokens == 100


def test_reasoning_tokens_add_to_output(cfg, data_root, writing_root):
    from dataclasses import replace
    model = replace(cfg.model("paid"), reasoning_tokens_per_item=500)
    est = estimate_model(cfg, model, ["afrimmlu"], ["yo"], None, None, data_root=data_root, writing_root=writing_root)
    assert est.output_tokens == 2 * (10 + 500)


def test_judge_estimate_scales_with_models_and_languages(cfg):
    one = estimate_judge(cfg, 1, ["yo"], 5)
    four = estimate_judge(cfg, 2, ["yo", "pcm"], 5)
    assert one.items == 5 and four.items == 20
    assert four.cost == pytest.approx(one.cost * 4)


def test_table_marks_unconfirmed_prices_and_totals(cfg, data_root, writing_root):
    est = estimate_model(cfg, cfg.model("paid"), ["afrimmlu"], ["yo"], None, None, data_root=data_root, writing_root=writing_root)
    text = format_estimates([est])
    assert "UNCONFIRMED" in text and "total" in text


def test_thinking_models_without_a_measured_budget_are_flagged(cfg, data_root, writing_root):
    from dataclasses import replace
    thinker = replace(cfg.model("paid"), reasoning={"effort": "low"})
    off = replace(cfg.model("paid"), reasoning={"enabled": False})
    measured = replace(thinker, reasoning_tokens_per_item=200)
    rows = [estimate_model(cfg, m, ["afrimmlu"], ["yo"], None, None, data_root=data_root, writing_root=writing_root)
            for m in (thinker, off, measured)]
    assert [e.thinking_unmeasured for e in rows] == [True, False, False]
    assert "thinking tokens not counted" in format_estimates(rows[:1])
