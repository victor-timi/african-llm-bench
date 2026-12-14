"""Writes the token tax page's data file from results/token-tax/summary.json."""
import datetime as dt
import json
from pathlib import Path

from albench.languages import LANGUAGES
from albench.tokentax.sample import ENGLISH, tax_languages

SITE = Path("web/src/data/token-tax.json")
PUBLIC = Path("web/public/data/token-tax")


def _previous_example(out: Path) -> dict[str, str] | None:
    return json.loads(out.read_text(encoding="utf-8")).get("example") if out.exists() else None


def export(summary: Path, out: Path = SITE, example: dict[str, str] | None = None) -> Path:
    """The page data; the worked example sentence is kept from the last export when this run has none."""
    rows = json.loads(summary.read_text(encoding="utf-8"))
    data = {
        "languages": [{"code": c, "name": LANGUAGES[c].name} for c in tax_languages()],
        "baseline": ENGLISH,
        "date": dt.date.today().isoformat(),
        "example": example if example is not None else _previous_example(out),
        "models": [{k: r.get(k) for k in ("model", "label", "org", "open_weights", "status", "method", "sentences", "window", "languages", "example_tokens")}
                   for r in rows],
    }
    out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return out


def export_examples(summary: Path, sentences: dict[str, list[str]], out: Path = PUBLIC / "examples.json") -> Path:
    """The examples view's data, fetched only by that page: every sampled sentence and each measured model's count for each."""
    rows = json.loads(summary.read_text(encoding="utf-8"))
    data = {
        "sentences": sentences,
        "models": [{"model": r["model"], "label": r.get("label"), "org": r.get("org"), "method": r.get("method"), "counts": r.get("counts")}
                   for r in rows if r.get("status") == "measured" and r.get("counts")],
    }
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False) + "\n", encoding="utf-8")
    return out


def export_pieces(rows: list[dict], root: Path = PUBLIC / "pieces") -> Path:
    """One file per model with the text each token covers, per language and sentence, fetched when the model is picked."""
    root.mkdir(parents=True, exist_ok=True)
    for r in rows:
        if r.get("pieces"):
            (root / f"{r['model']}.json").write_text(json.dumps(r["pieces"], ensure_ascii=False) + "\n", encoding="utf-8")
    return root
