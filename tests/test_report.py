import csv

from albench.chart import bar_chart_svg
from albench.report import pivot, read_scores, summary_markdown, write_scores

ROWS = [
    {"model": "a", "task": "afrimmlu", "lang": "yo", "metric": "accuracy", "value": 0.5, "n": 10},
    {"model": "a", "task": "belebele", "lang": "yo", "metric": "accuracy", "value": 0.7, "n": 10},
    {"model": "b", "task": "afrimmlu", "lang": "yo", "metric": "accuracy", "value": 0.9, "n": 10},
    {"model": "b", "task": "human", "lang": "pcm", "metric": "rating", "value": 4.0, "n": 3},
]


def test_scores_round_trip_as_json_and_csv(tmp_path):
    write_scores(ROWS, tmp_path)
    assert read_scores(tmp_path) == ROWS
    with open(tmp_path / "scores.csv") as f:
        assert len(list(csv.DictReader(f))) == 4


def test_pivot_averages_tasks_per_language():
    assert pivot(ROWS, ("afrimmlu", "belebele"), ("accuracy",))["a"]["yo"] == 0.6


def test_summary_ranks_best_model_first_and_includes_human_table():
    text = summary_markdown(ROWS)
    table = text.split("### Native")[0]
    assert table.index("| b |") < table.index("| a |")
    assert "Native speaker rating" in text and "4.00" in text


def test_chart_has_one_bar_per_value_with_hover_labels():
    svg = bar_chart_svg({"a": {"yo": 0.6, "sw": 0.4}, "b": {"yo": 0.9}}, "t")
    assert svg.count("<title>") == 3
    assert "a, Yorùbá: 60.0%" in svg
