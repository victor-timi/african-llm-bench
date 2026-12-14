"""Named entities: gold spans from BIO tags, the model's JSON reply, and entity-level F1."""
import json
import re
import unicodedata
from collections import Counter

from albench.scoring.parse import strip_reasoning

ENTITY_TYPES = ("PER", "ORG", "LOC", "DATE")
JSON_OBJECT = re.compile(r"\{.*\}", re.DOTALL)


def bio_entities(tokens: list[str], tags: list[str]) -> list[tuple[str, str]]:
    """Return (type, text) for every entity span; an I- tag that does not continue a span starts one."""
    spans: list[tuple[str, list[str]]] = []
    previous = "O"
    for token, tag in zip(tokens, tags):
        prefix, _, kind = tag.partition("-")
        if kind not in ENTITY_TYPES or prefix not in ("B", "I"):
            previous = "O"
            continue
        if prefix == "I" and previous == kind:
            spans[-1][1].append(token)
        else:
            spans.append((kind, [token]))
        previous = kind
    return [(kind, " ".join(words)) for kind, words in spans]


SPACE_BEFORE_PUNCT = re.compile(r"\s+([,.;:!?])")


def _normalise(text: str) -> str:
    """Composed accents (MasakhaNER Yoruba stores them split), one space, no space before punctuation, any case."""
    text = unicodedata.normalize("NFC", " ".join(str(text).split()))
    return SPACE_BEFORE_PUNCT.sub(r"\1", text).casefold()


def entity_counter(entities: list[tuple[str, str]]) -> Counter:
    return Counter((kind, _normalise(text)) for kind, text in entities)


def parse_entities(text: str) -> list[tuple[str, str]] | None:
    """Read {"PER": [...], "ORG": [...], "LOC": [...], "DATE": [...]}; None when the reply is not that JSON."""
    match = JSON_OBJECT.search(strip_reasoning(text))
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None
    if not isinstance(data, dict):
        return None
    found = []
    for kind in ENTITY_TYPES:
        values = data.get(kind, [])
        if not isinstance(values, list):
            return None
        found += [(kind, str(v)) for v in values if str(v).strip()]
    return found


def entity_f1(pairs: list[tuple[Counter, Counter]]) -> dict[str, float]:
    """Micro precision, recall and F1 over (predicted, gold) entity multisets."""
    hits = sum(sum((pred & gold).values()) for pred, gold in pairs)
    predicted = sum(sum(pred.values()) for pred, _ in pairs)
    gold = sum(sum(g.values()) for _, g in pairs)
    precision = hits / predicted if predicted else 0.0
    recall = hits / gold if gold else 0.0
    f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
    return {"precision": precision, "recall": recall, "f1": f1}
