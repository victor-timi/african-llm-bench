"""Extract a chosen letter or a final number from free-form model output."""
import re

THINK_BLOCK = re.compile(r"<think>.*?</think>", re.DOTALL | re.IGNORECASE)
NUMBER = r"-?\d[\d,]*(?:\.\d+)?"


def strip_reasoning(text: str) -> str:
    return THINK_BLOCK.sub("", text or "").strip()


ANSWER_WORDS = r"answer|jibu|idahun|azịza|amsa"


def _last(pattern: str, body: str) -> str | None:
    matches = re.findall(pattern, body, re.MULTILINE)
    return matches[-1].upper() if matches else None


def parse_choice(text: str, letters: str = "ABCD") -> str | None:
    """Return the option letter the model chose, or None when no clear choice is given.

    Models that reason aloud often name other options before deciding, so the last
    explicit statement wins: first an answer statement ("Answer: B", "Idahun: C"),
    then a line holding only a letter, then a mention such as "option D".
    """
    body = strip_reasoning(text)
    allowed = f"[{letters}]"
    patterns = [
        rf"(?i:{ANSWER_WORDS})\s*(?:is|:)?\s*[*(\[]*(?i:option|choice)?\s*[*(\[]*({allowed})\b",
        rf"^\s*[*(\[]*({allowed})(?:[*)\].:]+|\s*$)",
        rf"(?i:option|choice)\s*[*(\[]*({allowed})\b",
    ]
    for pattern in patterns:
        choice = _last(pattern, body)
        if choice:
            return choice
    return None


def _to_number(raw: str) -> float | None:
    try:
        return float(raw.replace(",", ""))
    except ValueError:
        return None


def parse_number(text: str) -> float | None:
    """Return the final numeric answer: the number after 'Answer:', else the last number in the text."""
    body = strip_reasoning(text)
    tagged = re.findall(rf"(?i:answer)\s*(?:is)?\s*[:=]?\s*\**\s*[$₦]?\s*({NUMBER})", body)
    if tagged:
        return _to_number(tagged[-1])
    numbers = re.findall(NUMBER, body)
    return _to_number(numbers[-1]) if numbers else None
