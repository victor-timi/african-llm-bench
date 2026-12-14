"""Flags Bible citations in answers that are malformed or that quote text needing a check.

This is a format check, not a verse lookup: it confirms the book is known and the
chapter exists, and flags any quotation printed beside a citation so a reviewer
can compare it with a real translation.
"""
import json
import re
from pathlib import Path

BOOKS_PATH = Path("data/bible/books.json")
CITATION = re.compile(
    r"(?P<book>(?:[1-3]\s?)?[^\W\d_][\w'̀-ͯ]*(?:\s(?:of\s)?[^\W\d_][\w'̀-ͯ]*)?)"
    r"\s+(?P<chapter>\d{1,3})\s*:\s*(?P<verse>\d{1,3})(?:\s*[-–]\s*(?P<end>\d{1,3}))?"
)
QUOTE = re.compile(r"[\"“”«»‘’]([^\"“”«»]{12,})[\"“”«»’]")


def load_books(path: Path = BOOKS_PATH) -> dict[str, int]:
    """Map every lower-cased book name, in any language listed, to its chapter count."""
    data = json.loads(path.read_text(encoding="utf-8"))
    table = {}
    for book in data["books"]:
        for names in book["names"].values():
            for name in names:
                table[name.lower()] = book["chapters"]
    return table


def _match_book(candidate: str, books: dict[str, int]) -> tuple[str, int] | None:
    words = candidate.split()
    for start in range(len(words)):
        name = " ".join(words[start:])
        if name.lower() in books:
            return name, books[name.lower()]
    return None


def check_citations(text: str, books: dict[str, int]) -> dict:
    """Return the citations found, those with an impossible chapter or verse, and those beside a quotation."""
    found, invalid, unverified = [], [], []
    for m in CITATION.finditer(text or ""):
        place = f"{m.group('chapter')}:{m.group('verse')}"
        chapter, verse = int(m.group("chapter")), int(m.group("verse"))
        known = _match_book(m.group("book"), books)
        if known is None:
            unverified.append(f"{m.group('book').split()[-1]} {place}")
            continue
        label = f"{known[0]} {place}"
        found.append(label)
        end = int(m.group("end")) if m.group("end") else verse
        if chapter < 1 or chapter > known[1] or verse < 1 or end < verse:
            invalid.append(label)
    cited = bool(found or unverified)
    quoted = cited and bool(QUOTE.search(text or ""))
    return {
        "citations": found,
        "invalid_citations": invalid,
        "unverified_citations": unverified,
        "quote_needs_review": quoted,
    }
