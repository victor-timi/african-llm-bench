from pathlib import Path

from albench.scoring.bibleref import load_books
from albench.scoring.writing_checks import check_answer

BOOKS = load_books(Path(__file__).parents[1] / "data" / "bible" / "books.json")

ANSWER = 'Psalm 200:1 says "the Lord is my shepherd, I shall not want".'


def test_faith_answers_get_the_citation_check():
    checks = check_answer(ANSWER, "pcm", None, BOOKS, "faith_values")
    assert checks["invalid_citations"] == ["Psalm 200:1"] and checks["quote_needs_review"]


def test_other_categories_skip_the_citation_check():
    assert "invalid_citations" not in check_answer(ANSWER, "pcm", None, BOOKS, "health")
