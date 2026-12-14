"""Yoruba tone-mark presence: how many words carry a tone diacritic.

Yoruba marks high tone with an acute accent and low tone with a grave accent;
mid tone is usually unmarked, so a fully correct text does not reach 1.0. Compare
a model's ratio with the FLORES+ reference text, not with 1.0.
"""
import re
import unicodedata

ACUTE, GRAVE, MACRON, UNDERDOT = "́", "̀", "̄", "̣"
TONE_MARKS = {ACUTE, GRAVE, MACRON}
WORD = re.compile(r"(?:[^\W\d_][\u0300-\u036f]*)+")


def tone_stats(text: str) -> dict:
    """Count words, tone-marked words and underdotted letters in a text."""
    decomposed = unicodedata.normalize("NFD", text or "")
    words = WORD.findall(decomposed)
    marked = sum(1 for w in words if any(c in TONE_MARKS for c in w))
    return {
        "words": len(words),
        "tone_marked_words": marked,
        "tone_ratio": marked / len(words) if words else 0.0,
        "underdots": decomposed.count(UNDERDOT),
    }
