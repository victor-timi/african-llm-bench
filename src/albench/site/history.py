"""Keeps a dated snapshot of every published run and builds the history file the site charts over time."""
import json
from pathlib import Path

HISTORY_SCHEMA = 1


def snapshot_of(data: dict) -> dict:
    """The parts of one run that are compared over time: rank, overall and per-language scores."""
    return {
        "run_date": data["run_date"], "version": data["version"],
        "models": [{"name": m["name"], "label": m["label"], "org": m["org"], "slug": m["slug"], "rank": m["rank"],
                    "overall": m["overall"], "langs": m["langs"]} for m in data["models"]],
    }


def save_snapshot(data: dict, history_dir: Path) -> Path:
    """Writes the run to <history_dir>/<run_date>.json, replacing an earlier export from the same day."""
    history_dir.mkdir(parents=True, exist_ok=True)
    path = history_dir / f"{data['run_date']}.json"
    path.write_text(json.dumps(snapshot_of(data), ensure_ascii=False, indent=1), encoding="utf-8")
    return path


def load_snapshots(history_dir: Path) -> list[dict]:
    if not history_dir.exists():
        return []
    return [json.loads(p.read_text(encoding="utf-8")) for p in sorted(history_dir.glob("*.json"))]


def build_history(snapshots: list[dict], languages: list[dict], preview: bool = False) -> dict:
    """Every run in date order, oldest first."""
    runs = sorted(snapshots, key=lambda s: s["run_date"])
    return {"schema": HISTORY_SCHEMA, "preview": preview, "languages": languages, "runs": runs}
