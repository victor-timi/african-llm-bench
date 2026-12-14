import json
import sys
from pathlib import Path

PAPER = Path(__file__).resolve().parent.parent / "paper"
sys.path.insert(0, str(PAPER))

import build_tables  # noqa: E402

LANGS = [{"code": c, "name": c} for c in ("yo", "ig", "ha", "pcm", "sw")]


def _cell(score, se=1.0):
    return {"score": score, "se": se}


def _model(name, score, open_weights=True, price=1.0):
    groups = {"knowledge": _cell(score), "translation": {"score": score, "se": None}}
    return {"name": name, "label": name.title(), "open_weights": open_weights, "rank": 1, "price_in": price, "price_out": price,
            "overall": _cell(score), "groups": groups, "langs": {"yo": _cell(score), "pcm": None},
            "cells": {"knowledge": {"yo": _cell(score)}}, "usage": {"cost_per_1k": price, "no_answer_pct": 0.0},
            "writing": {"yo": {"judge": 4.0, "lang_match": 0.9, "tone_ratio": 0.8}, "pcm": {"judge": 3.0, "lang_match": 0.5}}}


def _tax_model(name, ratio, status="measured"):
    if status != "measured":
        return {"model": name, "label": name.title(), "status": status, "method": "api", "sentences": 200}
    langs = {"en": {"ratio": 1.0, "tokens_per_word": 1.0, "chars_per_token": 5.0, "words_in_window": 1000, "lone_marks": 0.0}}
    langs.update({c: {"ratio": ratio, "tokens_per_word": 2.0, "chars_per_token": 2.0, "words_in_window": 500, "lone_marks": 0.05}
                  for c in ("yo", "ig", "ha", "sw")})
    return {"model": name, "label": name.title(), "status": "measured", "method": "tokenizer", "sentences": 200,
            "window": 128000, "languages": langs}


def _repo(tmp_path, tax_models):
    (tmp_path / "web/src/data").mkdir(parents=True)
    (tmp_path / "config").mkdir()
    (tmp_path / "results/combined").mkdir(parents=True)
    board = {"run_date": "2030-01-01", "languages": LANGS, "groups": ["knowledge", "translation"],
             "judge": {"label": "Judge & Co"}, "items_per_task": {"afrimmlu": 50, "writing": 50},
             "models": [_model("alpha", 80.0, open_weights=False), _model("beta", 70.0)]}
    (tmp_path / "web/src/data/leaderboard.json").write_text(json.dumps(board))
    (tmp_path / "web/src/data/token-tax.json").write_text(json.dumps({"date": "2030-01-02", "models": tax_models}))
    (tmp_path / "config/bench.toml").write_text(
        '[[models]]\nname = "alpha"\n[[models]]\nname = "beta"\n[[models]]\nname = "gamma"\nlabel = "Gamma 32B"\nopen_weights = true\n')
    rows = [{"model": "alpha", "task": "flores", "lang": "yo", "metric": "chrf++_en-xx", "value": 40.0, "n": 25}]
    (tmp_path / "results/combined/scores.json").write_text(json.dumps(rows))
    return tmp_path


def _build(tmp_path, tax_models):
    out = tmp_path / "generated"
    assert build_tables.main(["--root", str(_repo(tmp_path, tax_models)), "--out", str(out)]) == 0
    return {p.name: p.read_text() for p in out.iterdir()}


def test_numbers_come_from_the_data_and_pending_models_are_marked(tmp_path):
    files = _build(tmp_path, [_tax_model("alpha", 2.0), _tax_model("beta", 2.5), _tax_model("gpt", 0, "pending")])
    macros = files["macros.tex"]
    assert r"\newcommand{\TopModel}{Alpha}" in macros
    assert r"\newcommand{\OpenGap}{10.0}" in macros
    assert r"\newcommand{\PendingModels}{Gamma 32B}" in macros
    assert r"\newcommand{\JudgeLabel}{Judge \& Co}" in macros
    assert r"\newcommand{\TaxMinRatio}{2.00}" in macros and r"\newcommand{\TaxMaxRatio}{2.50}" in macros
    assert r"\newcommand{\YoWindowShare}{50}" in macros
    assert "Gamma 32B & yes & pending" in files["tab_overall.tex"]
    assert "80.0\\,\\textpm\\,2.0" in files["tab_overall.tex"]
    assert "Gpt & provider count" in files["tab_tokentax.tex"] and "pending" in files["tab_tokentax.tex"]
    assert "40.0" in files["tab_translation.tex"]
    assert "not in this build" in files["tab_splits.tex"]


def test_every_macro_is_defined_when_nothing_is_counted_yet(tmp_path):
    macros = _build(tmp_path, [_tax_model("gpt", 0, "pending")])["macros.tex"]
    for name in ("TaxMinRatio", "TaxMaxModel", "YoWindowShare", "WindowTokens", "TaxTopLang"):
        assert f"\\newcommand{{\\{name}}}{{pending}}" in macros
    assert r"\newcommand{\TaxPendingModels}{Gpt}" in macros


def test_missing_leaderboard_is_refused_with_the_fix(tmp_path):
    import pytest

    with pytest.raises(FileNotFoundError, match="site-data"):
        build_tables.main(["--root", str(tmp_path), "--out", str(tmp_path / "generated")])
