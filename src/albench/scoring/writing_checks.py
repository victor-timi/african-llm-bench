"""Automatic checks on one open-ended answer: language, Yoruba tone marks, and Bible citations on faith questions."""
from albench.scoring.bibleref import check_citations
from albench.scoring.langid import identify
from albench.scoring.tone import tone_stats

# Only these questions invite scripture, so only their answers get the citation check.
CITATION_CATEGORIES = {"faith_values"}


def check_answer(text: str, lang: str, profiles: dict | None, books: dict[str, int], category: str = "") -> dict:
    result: dict = {}
    if profiles:
        detected, _ = identify(text, profiles)
        result["detected_lang"] = detected
        result["lang_match"] = detected == lang
    if lang == "yo":
        result["tone_ratio"] = tone_stats(text)["tone_ratio"]
    if category in CITATION_CATEGORIES:
        result.update(check_citations(text, books))
    return result
