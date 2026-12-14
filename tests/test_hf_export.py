import csv
import importlib.util
import json
from pathlib import Path

_SPEC = importlib.util.spec_from_file_location("hf_export", Path(__file__).resolve().parent.parent / "hf" / "export.py")
hf_export = importlib.util.module_from_spec(_SPEC)
_SPEC.loader.exec_module(hf_export)


def _rows(path):
    with path.open(encoding="utf-8") as f:
        return list(csv.DictReader(f))


def _repo(tmp_path):
    (tmp_path / "web/src/data").mkdir(parents=True)
    (tmp_path / "results/combined").mkdir(parents=True)
    (tmp_path / "results/token-tax").mkdir(parents=True)
    board = {"models": [{"name": "alpha", "label": "Alpha", "rank": 1, "overall": {"score": 70.0, "se": 1.0},
                         "groups": {"knowledge": {"score": 70.0, "se": 1.0}}, "langs": {"yo": {"score": 70.0, "se": 1.0}},
                         "cells": {"knowledge": {"yo": {"score": 70.0, "se": 1.0}, "pcm": None}},
                         "usage": {"cost_per_1k": 0.5, "no_answer_pct": 0.0}}]}
    (tmp_path / "web/src/data/leaderboard.json").write_text(json.dumps(board))
    scores = [
        {"model": "alpha", "task": "afrimmlu", "lang": "yo", "metric": "accuracy", "value": 0.8, "n": 50},
        {"model": "alpha", "task": "afrimmlu:heldout", "lang": "yo", "metric": "accuracy", "value": 0.7, "n": 10},
        {"model": "alpha", "task": "judge", "lang": "yo", "metric": "fluency", "value": 4.0, "n": 50},
        {"model": "alpha", "task": "writing", "lang": "yo", "metric": "lang_match", "value": 1.0, "n": 50},
        {"model": "judge:j", "task": "judge", "lang": "yo", "metric": "cost_usd", "value": 0.1, "n": 50},
    ]
    (tmp_path / "results/combined/scores.json").write_text(json.dumps(scores))
    tax = [{"model": "alpha", "status": "measured", "method": "tokenizer", "sentences": 200, "window": 128000,
            "counts": {"yo": [1, 2]}, "example_tokens": {"yo": 3},
            "languages": {"yo": {"ratio": 2.0, "tokens_per_sentence": 50.0, "usd_per_1k": 0.01}}},
           {"model": "gpt", "status": "pending", "method": "api", "sentences": 200}]
    (tmp_path / "results/token-tax/summary.json").write_text(json.dumps(tax))
    return tmp_path


def test_export_writes_aggregates_only(tmp_path):
    out = tmp_path / "out"
    counts = hf_export.export(_repo(tmp_path), "results/combined", out)
    assert counts == {"leaderboard.csv": 4, "scores.csv": 2, "writing.csv": 2, "token_tax.csv": 2}
    scores = _rows(out / "scores.csv")
    assert [(r["task"], r["split"]) for r in scores] == [("afrimmlu", "all"), ("afrimmlu", "heldout")]
    assert {r["model"] for r in _rows(out / "writing.csv")} == {"alpha"}
    tax = _rows(out / "token_tax.csv")
    assert tax[0]["ratio"] == "2.0" and tax[0]["usd_per_1k_sentences"] == "0.01"
    assert tax[1]["status"] == "pending" and tax[1]["ratio"] == ""
    assert (out / "README.md").exists()
    text = "".join(p.read_text() for p in out.glob("*.csv"))
    for private in ("counts", "example_tokens", "item_id"):
        assert private not in text


def test_export_without_results_writes_headers_only(tmp_path):
    counts = hf_export.export(tmp_path, "results/combined", tmp_path / "out")
    assert set(counts.values()) == {0}
    assert _rows(tmp_path / "out" / "scores.csv") == []
