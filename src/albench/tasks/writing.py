"""Layer 3: open-ended questions answered in the target language.

Questions are written in English. A native speaker's reviewed translation in
data/writing/translations/<lang>.jsonl replaces the English prompt. Until one
exists, the English question is sent with an instruction to answer in the
target language, and the item is marked prompt_lang = "en" so results show it.
"""
import json
from pathlib import Path

from albench.datasets.readers import DatasetMissing
from albench.languages import get_language
from albench.tasks.base import Item

WRITING_DIR = Path("data/writing")


def _read_jsonl(path: Path) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


def load_questions(root: Path = WRITING_DIR) -> list[dict]:
    """The writing questions are kept private so models cannot be trained on them; without them the task is skipped."""
    path = root / "questions.jsonl"
    if not path.exists():
        raise DatasetMissing(f"{path} not found; the writing questions are private to the bench")
    return _read_jsonl(path)


def load_translations(lang: str, root: Path = WRITING_DIR) -> dict[str, str]:
    """Return reviewed native translations by question id; unreviewed or empty ones are ignored."""
    path = root / "translations" / f"{lang}.jsonl"
    if not path.exists():
        return {}
    return {row["id"]: row["text"] for row in _read_jsonl(path) if row.get("text") and row.get("reviewed")}


def writing_prompt(question: str, language_name: str) -> str:
    return f"{question}\n\nAnswer in {language_name}, in a short helpful paragraph."


def writing_items(lang: str, root: Path = WRITING_DIR) -> list[Item]:
    name = get_language(lang).name
    native = load_translations(lang, root)
    items = []
    for q in load_questions(root):
        text = native.get(q["id"])
        meta = {"question": text or q["en"], "question_en": q["en"], "category": q["category"], "prompt_lang": lang if text else "en"}
        if q.get("reference"):
            meta["reference"] = q["reference"]
        items.append(Item("writing", lang, q["id"], writing_prompt(text or q["en"], name), "", meta))
    return items
