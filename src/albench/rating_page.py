"""Layer 5: builds a blind, offline HTML page for native-speaker ratings, and reads the exports back.

Model names never enter the page. Each answer gets a random id; the id to model
map is written to a separate key file that raters never receive.
"""
import json
import random
import secrets
from collections import defaultdict
from pathlib import Path

from albench.languages import LANGUAGES
from albench.scoring.metrics import mean

ASSETS = Path(__file__).with_name("rating")
TEMPLATE = ASSETS / "page.html"
DATA_MARKER = "/*RATING_DATA*/null"
STRINGS_MARKER = "/*STRINGS*/null"
STYLE_MARKER = "/*STYLE*/"
SCRIPT_MARKER = "/*SCRIPT*/"
CRITERIA = ("correct", "fluent", "natural")


class RatingTemplateError(ValueError):
    """The rating page template is missing a marker the builder fills in."""


def load_writing_records(results: Path) -> dict[tuple[str, str], dict[str, dict]]:
    """Return {(lang, question id): {model: record}} from a run's items folder."""
    grouped: dict[tuple[str, str], dict[str, dict]] = defaultdict(dict)
    for path in sorted((results / "items").glob("*/writing_*.jsonl")):
        model, lang = path.parent.name, path.stem.removeprefix("writing_")
        for line in path.read_text(encoding="utf-8").splitlines():
            record = json.loads(line)
            grouped[(lang, record["item_id"])][model] = record
    return grouped


def blind(grouped: dict[tuple[str, str], dict[str, dict]], seed: int) -> tuple[dict, dict[str, dict]]:
    """Shuffle answers per question and hide model names. Returns page data and the private key."""
    rng = random.Random(seed)
    items, key = [], {}
    for (lang, qid), by_model in sorted(grouped.items()):
        answers = []
        for model, record in by_model.items():
            aid = secrets.token_hex(6)
            key[aid] = {"model": model, "lang": lang, "qid": qid}
            answers.append({"aid": aid, "text": record["output"]})
        rng.shuffle(answers)
        first = next(iter(by_model.values()))["meta"]
        items.append({
            "qid": qid,
            "lang": lang,
            "question": first.get("question", first["question_en"]),
            "question_en": first["question_en"],
            "answers": answers,
        })
    rng.shuffle(items)
    langs = {code: LANGUAGES[code].name for code in sorted({i["lang"] for i in items})}
    return {"version": 1, "languages": langs, "items": items}, key


def _safe_json(value: object) -> str:
    return json.dumps(value, ensure_ascii=False).replace("</", "<\\/")


def render_page(data: dict, template: Path = TEMPLATE, assets: Path = ASSETS) -> str:
    """Inline the styles, script, copy and data so the page works as one offline file."""
    html = template.read_text(encoding="utf-8")
    for marker in (DATA_MARKER, STRINGS_MARKER, STYLE_MARKER, SCRIPT_MARKER):
        if marker not in html:
            raise RatingTemplateError(f"rating template is missing the marker {marker}")
    strings = json.loads((assets / "strings.json").read_text(encoding="utf-8"))
    script = (assets / "page.js").read_text(encoding="utf-8").replace("</", "<\\/")
    style = (assets / "page.css").read_text(encoding="utf-8").replace("</", "<\\/")
    html = html.replace(STYLE_MARKER, style).replace(SCRIPT_MARKER, script)
    return html.replace(STRINGS_MARKER, _safe_json(strings)).replace(DATA_MARKER, _safe_json(data))


def build_rating_page(results: Path, out: Path, seed: int = 0) -> tuple[Path, Path]:
    data, key = blind(load_writing_records(results), seed)
    out.mkdir(parents=True, exist_ok=True)
    page, key_path = out / "rate.html", out / "key.json"
    page.write_text(render_page(data), encoding="utf-8")
    key_path.write_text(json.dumps(key, indent=1), encoding="utf-8")
    return page, key_path


def _entry_scores(entry: dict) -> dict[str, float]:
    """Read one exported entry: three criterion scores (version 2) or a single score (version 1)."""
    valid = lambda v: isinstance(v, (int, float)) and 1 <= v <= 5
    scores = {c: float(entry[c]) for c in CRITERIA if valid(entry.get(c))}
    if scores:
        scores["rating"] = mean(list(scores.values()))
    elif valid(entry.get("score")):
        scores["rating"] = float(entry["score"])
    return scores


def summarise_ratings(exports: list[dict], key: dict[str, dict]) -> list[dict]:
    """Unblind rater exports into rows per model, language and metric with the mean 1 to 5 score."""
    scores: dict[tuple[str, str, str], list[float]] = defaultdict(list)
    for export in exports:
        for entry in export.get("scores", []):
            target = key.get(entry.get("aid", ""))
            if not target:
                continue
            for metric, value in _entry_scores(entry).items():
                name = metric if metric == "rating" else f"rating_{metric}"
                scores[(target["model"], target["lang"], name)].append(value)
    return [
        {"model": m, "task": "human", "lang": lang, "metric": metric, "value": round(mean(v), 4), "n": len(v)}
        for (m, lang, metric), v in sorted(scores.items())
    ]
