"""Builds the one JSON file the leaderboard site reads, from a run's scores and the model config."""
import json
from datetime import UTC, datetime
from importlib.metadata import version
from pathlib import Path

from albench.config import BenchConfig, Model
from albench.languages import LANGUAGES
from albench.site.aggregate import model_cells, summarise_cells, tied_ranks, usage
from albench.site.groups import GROUPS
from albench.holdout import SPLITS, untag_split
from albench.site.history import build_history, load_snapshots, save_snapshot

SCHEMA_VERSION = 1
WRITING_METRICS = {
    "judge": ("judge", ("fluency", "correctness", "naturalness")),
    "fluency": ("judge", ("fluency",)),
    "correctness": ("judge", ("correctness",)),
    "naturalness": ("judge", ("naturalness",)),
    "lang_match": ("writing", ("lang_match",)),
    "tone_ratio": ("writing", ("tone_ratio",)),
    "human": ("human", ("rating",)),
}


class SiteDataError(ValueError):
    """The results folder cannot be turned into site data."""


def _mean_of(rows: list[dict], model: str, lang: str, task: str, metrics: tuple[str, ...]) -> float | None:
    values = [r["value"] for r in rows if r["model"] == model and r["lang"] == lang and r["task"] == task
              and r["metric"] in metrics and r["n"]]
    return round(sum(values) / len(values), 4) if values else None


def _writing(rows: list[dict], model: str, langs: list[str]) -> dict[str, dict[str, float | None]]:
    return {lang: {key: _mean_of(rows, model, lang, task, metrics) for key, (task, metrics) in WRITING_METRICS.items()}
            for lang in langs}


def _thinking(model: Model) -> bool:
    return bool(model.reasoning) and model.reasoning.get("enabled", True) is not False


def _split_overall(rows: list[dict], model: str, langs: list[str]) -> dict[str, dict | None]:
    """Overall score on the public items and on the private held-out items; a large gap points to training on the test."""
    out = {}
    for split in SPLITS:
        part = untag_split(rows, split)
        out[split] = summarise_cells(model_cells(part, model, langs), langs)["overall"] if part else None
    return out


def _model_entry(rows: list[dict], model: Model, langs: list[str]) -> dict:
    cells = model_cells(rows, model.name, langs)
    return {
        "name": model.name, "label": model.label or model.name, "org": model.org, "slug": model.slug,
        "open_weights": model.open_weights, "thinking": _thinking(model),
        "price_in": model.input_per_million, "price_out": model.output_per_million,
        "cells": cells, **summarise_cells(cells, langs),
        "usage": usage(rows, model.name), "writing": _writing(rows, model.name, langs),
        "splits": _split_overall(rows, model.name, langs),
    }


def _items_per_task(rows: list[dict]) -> dict[str, int]:
    counts: dict[str, int] = {}
    for r in rows:
        if r["metric"] == "no_answer_rate" and r["task"] != "judge":
            counts[r["task"]] = max(counts.get(r["task"], 0), int(r["n"]))
    return counts


def build_site_data(rows: list[dict], cfg: BenchConfig, run_date: str, preview: bool = False) -> dict:
    """Every configured model with results, with cells, means, tied ranks, cost and writing details."""
    present = {r["model"] for r in rows}
    models = [m for m in cfg.models if m.name in present]
    if not models:
        raise SiteDataError("no configured model has results in this run")
    langs = [code for code in LANGUAGES if any(r["lang"] == code for r in rows)]
    entries = [_model_entry(rows, m, langs) for m in models]
    ranks = tied_ranks({e["name"]: e["overall"] for e in entries})
    for e in entries:
        e["rank"] = ranks[e["name"]]
    entries.sort(key=lambda e: -(e["overall"]["score"] if e["overall"] else -1))
    return {
        "schema": SCHEMA_VERSION, "version": version("african-llm-bench"), "run_date": run_date, "preview": preview,
        "languages": [{"code": c, "name": LANGUAGES[c].name} for c in langs],
        "groups": [g.key for g in GROUPS],
        "judge": {"name": cfg.judge.name, "label": cfg.judge.label or cfg.judge.name},
        "temperature": cfg.temperature,
        "items_per_task": _items_per_task(rows), "models": entries,
    }


def _write(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")


def export_site_data(results: Path, cfg: BenchConfig, out: Path, history_dir: Path) -> Path:
    """Writes the leaderboard, saves the run as a dated snapshot, and rebuilds history.json beside the leaderboard."""
    scores = results / "scores.json"
    if not scores.exists():
        raise SiteDataError(f"{scores} not found; run the benchmark first")
    rows = json.loads(scores.read_text(encoding="utf-8"))
    human = results / "human_scores.json"
    if human.exists():
        rows += json.loads(human.read_text(encoding="utf-8"))
    run_date = datetime.fromtimestamp(scores.stat().st_mtime, UTC).date().isoformat()
    data = build_site_data(rows, cfg, run_date)
    _write(out, data)
    save_snapshot(data, history_dir)
    _write(out.with_name("history.json"), build_history(load_snapshots(history_dir), data["languages"]))
    return out
