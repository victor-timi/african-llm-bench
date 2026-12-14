import csv

from albench.overview import model_overview, no_answer_markdown, overview_markdown, write_overview_csv


def _row(model, task, lang, metric, value, n=10):
    return {"model": model, "task": task, "lang": lang, "metric": metric, "value": value, "n": n}


ROWS = [
    _row("a", "afrimmlu", "yo", "accuracy", 0.5),
    _row("a", "afrimmlu", "yo", "cost_usd", 0.25),
    _row("a", "afrimmlu", "yo", "output_tokens", 1000),
    _row("a", "afrimmlu", "yo", "reasoning_tokens", 600),
    _row("a", "afrimmlu", "yo", "no_answer_rate", 0.2),
    _row("a", "masakhanews", "pcm", "cost_usd", 0.5),
    _row("a", "masakhanews", "pcm", "accuracy", 0.8, 30),
    _row("a", "masakhanews", "pcm", "no_answer_rate", 0.0, 30),
    _row("b", "afrimmlu", "yo", "accuracy", 0.9),
    _row("b", "afrimmlu", "yo", "no_answer_rate", 0.0),
    _row("judge:j", "judge", "yo", "cost_usd", 0.1),
]


def test_overview_sums_cost_and_weights_no_answer_by_items():
    by_model = {e["model"]: e for e in model_overview(ROWS)}
    assert by_model["a"]["cost_usd"] == 0.75
    assert by_model["a"]["no_answer_pct"] == 5.0          # 2 of 40 items
    assert by_model["a"]["knowledge_pct"] == 50.0 and by_model["a"]["news_topic_pct"] == 80.0
    assert by_model["b"]["cost_usd"] is None
    assert by_model["judge:j"]["cost_usd"] == 0.1


def test_overview_ranks_by_knowledge_and_writes_csv(tmp_path):
    overview = model_overview(ROWS)
    assert [e["model"] for e in overview][:2] == ["b", "a"]
    with open(write_overview_csv(overview, tmp_path)) as f:
        rows = {r["model"]: r for r in csv.DictReader(f)}
    assert rows["a"]["cost_usd"] == "0.75" and rows["a"]["no_answer_pct"] == "5.0"


def test_markdown_shows_cost_no_answer_and_missing_scores():
    text = overview_markdown(model_overview(ROWS))
    assert "| a | 0.7500 | 1,000 | 600 | 5.0 | 50.0 | 80.0 |" in text
    assert "n/a" in text


def test_no_answer_table_has_a_row_per_model_and_task():
    text = no_answer_markdown(ROWS)
    assert "| a / afrimmlu | 20.0 | n/a |" in text
    assert "| a / masakhanews | n/a | 0.0 |" in text


def test_empty_rows_give_no_tables():
    assert overview_markdown(model_overview([])) == "" and no_answer_markdown([]) == ""
