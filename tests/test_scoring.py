import pytest

from albench.scoring import task_scores
from albench.scoring.metrics import choice_correct, mean, number_correct


def test_choice_correct_compares_parsed_letter():
    assert choice_correct("Answer: C", "c")
    assert not choice_correct("Answer: B", "C")
    assert not choice_correct("no idea", "C")


def test_number_correct_matches_exact_value_only():
    assert number_correct("Answer: 18", "18")
    assert number_correct("Answer: 18.0", "18")
    assert not number_correct("Answer: 19", "18")
    assert not number_correct("Answer: 18", "not a number")


def test_mean_of_empty_list_is_zero():
    assert mean([]) == 0.0


def test_score_knowledge_reports_accuracy_per_language():
    records = [{"output": "A", "reference": "A"}, {"output": "B", "reference": "C"}]
    [row] = task_scores.score_knowledge("m", "afrimmlu", "yo", records)
    assert row == {"model": "m", "task": "afrimmlu", "lang": "yo", "metric": "accuracy", "value": 0.5, "n": 2}


def test_score_knowledge_uses_three_letters_for_xnli():
    records = [{"output": "D", "reference": "C"}, {"output": "C", "reference": "C"}]
    [row] = task_scores.score_knowledge("m", "afrixnli", "yo", records)
    assert row["value"] == 0.5


def test_score_knowledge_scores_math_numerically():
    records = [{"output": "Answer: 13", "reference": "13"}, {"output": "Answer: 12", "reference": "13"}]
    [row] = task_scores.score_knowledge("m", "afrimgsm", "yo", records)
    assert row["value"] == 0.5


def test_score_translation_splits_directions():
    records = [
        {"output": "Ẹ káàárọ̀.", "reference": "Ẹ káàárọ̀.", "meta": {"direction": "en-xx"}},
        {"output": "Hello.", "reference": "Good morning.", "meta": {"direction": "xx-en"}},
    ]
    rows = {r["metric"]: r for r in task_scores.score_translation("m", "yo", records)}
    assert rows["chrf++_en-xx"]["value"] == pytest.approx(100.0)
    assert rows["chrf++_xx-en"]["value"] < 50


def test_score_judge_counts_unparsed_replies():
    judgements = [{"fluency": 4.0, "correctness": 2.0, "naturalness": 3.0, "comment": ""}, None]
    rows = {r["metric"]: r for r in task_scores.score_judge("m", "yo", judgements)}
    assert rows["fluency"]["value"] == 4.0 and rows["fluency"]["n"] == 1
    assert rows["unparsed"]["value"] == 1.0
