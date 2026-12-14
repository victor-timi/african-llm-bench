from pathlib import Path

from albench.scoring.bibleref import check_citations, load_books

BOOKS = load_books(Path(__file__).parents[1] / "data" / "bible" / "books.json")


def test_valid_citation_is_recognised():
    result = check_citations("As John 3:16 teaches, God loves us.", BOOKS)
    assert result["citations"] == ["John 3:16"]
    assert result["invalid_citations"] == []
    assert result["quote_needs_review"] is False


def test_chapter_beyond_the_book_is_invalid():
    result = check_citations("See Jude 2:1 and Psalm 151:1.", BOOKS)
    assert result["invalid_citations"] == ["Jude 2:1", "Psalm 151:1"]


def test_numbered_books_and_ranges():
    result = check_citations("Read 1 Corinthians 13:4-7.", BOOKS)
    assert result["citations"] == ["1 Corinthians 13:4"]
    assert check_citations("Read 1 Corinthians 13:7-4.", BOOKS)["invalid_citations"]


def test_quotation_beside_a_citation_needs_review():
    text = 'John 3:16 says "For God so loved the world that he gave".'
    assert check_citations(text, BOOKS)["quote_needs_review"] is True


def test_unknown_book_names_are_unverified_not_invalid():
    result = check_citations("Yohana 3:16 inasema hivi.", BOOKS)
    assert result["unverified_citations"] == ["Yohana 3:16"]
    assert result["invalid_citations"] == []


def test_book_table_has_all_66_books():
    import json
    data = json.loads((Path(__file__).parents[1] / "data" / "bible" / "books.json").read_text())
    assert len(data["books"]) == 66
