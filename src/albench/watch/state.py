"""The watch's files in data/watch/ (gitignored): models already reported, the free token tax queue, the latest finds."""
import json
from pathlib import Path

WATCH_DIR = Path("data/watch")
SEEN = "seen.json"
PENDING = "pending-token-tax.json"
NEW = "new.json"


def _read(path: Path, empty):
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else empty


def _write(path: Path, value) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, indent=1, ensure_ascii=False), encoding="utf-8")
    return path


def load_seen(out: Path) -> dict[str, str]:
    """Candidate key to the date it was first reported."""
    return _read(out / SEEN, {})


def save_seen(out: Path, seen: dict[str, str]) -> Path:
    return _write(out / SEEN, dict(sorted(seen.items())))


def queue_token_tax(out: Path, entries: list[dict]) -> Path:
    """Adds open models with a free tokenizer to the queue the owner approves into config/tokenizers.toml."""
    queue = {e["name"]: e for e in _read(out / PENDING, [])}
    for entry in entries:
        queue.setdefault(entry["name"], entry)
    return _write(out / PENDING, sorted(queue.values(), key=lambda e: e["name"]))


def save_new(out: Path, found: list[dict]) -> Path:
    """This run's finds, one entry per model with its report section, for the GitHub issue workflow."""
    return _write(out / NEW, found)
