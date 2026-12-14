import pytest

from albench.client import Completion
from albench.config import Model
from albench.scoring.usage import is_no_answer, price, usage_record, usage_rows

MODEL = Model("m", "openrouter", "v/m", 2.0, 10.0)


@pytest.mark.parametrize("completion, expected", [
    (Completion("Answer: B", 10, 3, "stop"), False),
    (Completion("", 10, 0, "stop"), True),
    (Completion("   ", 10, 1, "stop"), True),
    (Completion("<think>A or B, hmm</think>", 10, 500, "stop"), True),
    (Completion("Let me think about option A", 10, 4096, "length"), True),
])
def test_no_answer_means_empty_or_cut_off(completion, expected):
    assert is_no_answer(completion) is expected


def test_price_uses_per_million_rates():
    assert price(MODEL, 1_000_000, 100_000) == pytest.approx(2.0 + 1.0)


def test_usage_rows_sum_tokens_and_cost_and_rate_no_answers():
    records = [
        {"no_answer": False, "usage": usage_record(Completion("B", 100, 50, "stop", 40))},
        {"no_answer": True, "usage": usage_record(Completion("", 100, 4096, "length", 4096))},
    ]
    rows = {r["metric"]: r for r in usage_rows("m", MODEL, "afrimmlu", "yo", records)}
    assert rows["input_tokens"]["value"] == 200
    assert rows["output_tokens"]["value"] == 4146
    assert rows["reasoning_tokens"]["value"] == 4136
    assert rows["cost_usd"]["value"] == pytest.approx((200 * 2.0 + 4146 * 10.0) / 1_000_000)
    assert rows["no_answer_rate"]["value"] == 0.5 and rows["no_answer_rate"]["n"] == 2


def test_usage_rows_for_no_records_are_zero():
    rows = {r["metric"]: r["value"] for r in usage_rows("m", MODEL, "afrimmlu", "yo", [])}
    assert rows["cost_usd"] == 0.0 and rows["no_answer_rate"] == 0.0
