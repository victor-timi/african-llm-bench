"""Turns token counts into the tax: tokens per sentence, the ratio against English, and dollars per 1,000 sentences."""
from collections.abc import Callable

from albench.tokentax.sample import ENGLISH

Counter = Callable[[str], int]


def count_all(count: Counter, sentences: dict[str, list[str]]) -> dict[str, list[int]]:
    return {lang: [count(s) for s in texts] for lang, texts in sentences.items()}


def tax(counts: dict[str, list[int]], input_per_million: float) -> dict[str, dict]:
    """Per language: mean tokens per sentence, total tokens over English's for the same sentences, and the input cost."""
    english = sum(counts[ENGLISH])
    out = {}
    for lang, values in counts.items():
        mean = sum(values) / len(values) if values else 0.0
        out[lang] = {
            "tokens_per_sentence": round(mean, 2),
            "ratio": round(sum(values) / english, 3) if english else None,
            "usd_per_1k": round(mean * 1000 * input_per_million / 1_000_000, 6),
        }
    return out
