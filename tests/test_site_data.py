import json

import pytest

from albench.config import load_config
from albench.site.aggregate import combine, tied_ranks, usage
from albench.site.export import SiteDataError, build_site_data, export_site_data
from albench.site.groups import GROUPS, normalise, normalised_se
from albench.site.history import build_history, save_snapshot, load_snapshots
from albench.site.preview import PREVIEW_RUNS, preview_rows

CFG = load_config()
MMLU = GROUPS[0].parts[0]
JUDGE = GROUPS[-1].parts[0]


def _row(model, task, lang, metric, value, n=100):
    return {"model": model, "task": task, "lang": lang, "metric": metric, "value": value, "n": n}


def test_chance_level_scores_zero_and_perfect_scores_hundred():
    assert normalise(MMLU, "yo", 0.25) == 0.0
    assert normalise(MMLU, "yo", 1.0) == 100.0
    assert normalise(MMLU, "yo", 0.10) == 0.0
    assert normalise(JUDGE, "yo", 3.0) == 50.0


def test_standard_error_only_for_proportions():
    assert normalised_se(MMLU, "yo", 0.5, 100) == pytest.approx(100 * 0.05 / 0.75)
    assert normalised_se(JUDGE, "yo", 3.0, 100) is None
    assert normalised_se(MMLU, "yo", 0.5, 0) is None


def test_combine_skips_missing_parts_and_returns_none_when_empty():
    assert combine([None, {"score": 40.0, "se": 3.0}, {"score": 60.0, "se": 4.0}]) == {"score": 50.0, "se": 2.5}
    assert combine([None, None]) is None
    assert combine([{"score": 10.0, "se": None}]) == {"score": 10.0, "se": None}


def test_overlapping_ranges_share_a_rank():
    ranks = tied_ranks({"a": {"score": 80, "se": 2}, "b": {"score": 78, "se": 2}, "c": {"score": 50, "se": 2}, "d": None})
    assert ranks == {"a": 1, "b": 1, "c": 3, "d": None}


def test_usage_counts_items_and_cost_without_judge_calls():
    rows = [_row("m", "afrimmlu", "yo", "cost_usd", 0.2), _row("m", "afrimmlu", "yo", "no_answer_rate", 0.1),
            _row("m", "judge", "yo", "cost_usd", 5.0), _row("m", "judge", "yo", "no_answer_rate", 0.5)]
    u = usage(rows, "m")
    assert u["items"] == 100 and u["cost_usd"] == 0.2 and u["cost_per_1k"] == 2.0 and u["no_answer_pct"] == 10.0


def test_site_data_has_ranked_models_cells_and_writing():
    name = CFG.models[0].name
    rows = [_row(name, "afrimmlu", "ha", "accuracy", 0.625), _row(name, "judge", "ha", "fluency", 4.0),
            _row(name, "writing", "ha", "lang_match", 0.9)]
    data = build_site_data(rows, CFG, "2026-12-12")
    model = data["models"][0]
    assert data["languages"] == [{"code": "ha", "name": "Hausa"}] and not data["preview"]
    assert model["rank"] == 1 and model["cells"]["knowledge"]["ha"]["score"] == 50.0
    assert model["cells"]["reasoning"]["ha"] is None
    assert model["writing"]["ha"]["fluency"] == 4.0 and model["writing"]["ha"]["human"] is None


def test_unknown_models_and_missing_results_are_rejected(tmp_path):
    with pytest.raises(SiteDataError):
        build_site_data([_row("not-in-config", "afrimmlu", "yo", "accuracy", 0.5)], CFG, "2026-12-12")
    with pytest.raises(SiteDataError):
        export_site_data(tmp_path, CFG, tmp_path / "out.json", tmp_path / "history")


def test_export_reads_scores_and_human_ratings(tmp_path):
    name = CFG.models[0].name
    (tmp_path / "scores.json").write_text(json.dumps([_row(name, "afrimmlu", "yo", "accuracy", 0.5)]))
    (tmp_path / "human_scores.json").write_text(json.dumps([_row(name, "human", "yo", "rating", 4.2, 3)]))
    out = export_site_data(tmp_path, CFG, tmp_path / "site" / "leaderboard.json", tmp_path / "history")
    data = json.loads(out.read_text())
    assert data["models"][0]["writing"]["yo"]["human"] == 4.2
    history = json.loads((tmp_path / "site" / "history.json").read_text())
    assert [r["run_date"] for r in history["runs"]] == [data["run_date"]]
    assert (tmp_path / "history" / f"{data['run_date']}.json").exists()


def test_preview_data_is_marked_and_covers_every_model():
    data = build_site_data(preview_rows(CFG), CFG, "2026-12-12", preview=True)
    assert data["preview"] is True
    assert {m["name"] for m in data["models"]} == {m.name for m in CFG.models}


def test_history_keeps_every_run_in_date_order(tmp_path):
    for date in ("2026-11-01", "2026-10-01", "2026-11-01"):
        save_snapshot(build_site_data(preview_rows(CFG), CFG, date), tmp_path)
    runs = build_history(load_snapshots(tmp_path), [])["runs"]
    assert [r["run_date"] for r in runs] == ["2026-10-01", "2026-11-01"]
    assert set(runs[0]["models"][0]) == {"name", "label", "org", "slug", "rank", "overall", "langs"}


def test_preview_runs_improve_and_late_models_join_later():
    first = build_site_data(preview_rows(CFG, step=0), CFG, PREVIEW_RUNS[0], preview=True)
    last = build_site_data(preview_rows(CFG, step=len(PREVIEW_RUNS) - 1), CFG, PREVIEW_RUNS[-1], preview=True)
    assert len(first["models"]) < len(last["models"])
    names = {m["name"] for m in first["models"]}

    def mean(d):
        return sum(m["overall"]["score"] for m in d["models"] if m["name"] in names) / len(names)

    assert mean(last) > mean(first)


def test_split_scores_are_exported_apart_and_never_change_the_overall():
    name = CFG.models[0].name
    rows = [_row(name, "afrimmlu", "ha", "accuracy", 0.625), _row(name, "afrimmlu:public", "ha", "accuracy", 0.75),
            _row(name, "afrimmlu:heldout", "ha", "accuracy", 0.25)]
    model = build_site_data(rows, CFG, "2026-12-12")["models"][0]
    assert model["overall"]["score"] == 50.0
    assert model["splits"]["public"]["score"] > model["splits"]["heldout"]["score"]


def test_without_split_rows_the_splits_are_empty_and_no_seed_is_published():
    name = CFG.models[0].name
    data = build_site_data([_row(name, "afrimmlu", "ha", "accuracy", 0.625)], CFG, "2026-12-12")
    assert data["models"][0]["splits"] == {"public": None, "heldout": None}
    assert "sample_seed" not in data
