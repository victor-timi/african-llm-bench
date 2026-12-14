"""Reads the repository's result files the paper is built from, tolerating results that are still pending."""
import json
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def _json(path: Path, default: object) -> object:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def _token_tax(root: Path) -> dict:
    """The newest token tax summary: results/token-tax when present, else the site's copy."""
    site = _json(root / "web/src/data/token-tax.json", {"models": []})
    summary = _json(root / "results/token-tax/summary.json", None)
    if isinstance(summary, list):
        return {"date": site.get("date"), "window": None, "models": summary}
    return site


def _config_models(root: Path) -> list[dict]:
    path = root / "config/bench.toml"
    if not path.exists():
        return []
    return tomllib.loads(path.read_text(encoding="utf-8")).get("models", [])


def load(root: Path = ROOT, results: str = "results/combined") -> dict:
    """Everything the tables need: leaderboard, token tax, configured models and raw score rows."""
    board = _json(root / "web/src/data/leaderboard.json", None)
    if board is None:
        raise FileNotFoundError("web/src/data/leaderboard.json is missing; run `albench site-data` first")
    return {
        "board": board,
        "tax": _token_tax(root),
        "config": _config_models(root),
        "scores": _json(root / results / "scores.json", []),
    }


def pending_models(inputs: dict) -> list[dict]:
    """Models in the config with no scores on the leaderboard yet."""
    scored = {m["name"] for m in inputs["board"]["models"]}
    return [m for m in inputs["config"] if m["name"] not in scored]


def label(model: dict) -> str:
    return model.get("label") or model.get("name", "")


def is_local(model: dict) -> bool:
    """No list price: the model runs on the bench's own machine."""
    return not model.get("price_in") and not model.get("price_out")
