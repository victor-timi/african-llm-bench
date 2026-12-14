"""The fixed FLORES+ sentences the token tax counts: the same sentence ids in English and every language that has them."""
import random
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.datasets.readers import flores_pairs
from albench.languages import LANGUAGES

SENTENCES = 200
ENGLISH = "en"


def tax_languages() -> list[str]:
    """Bench languages with FLORES+ text; Nigerian Pidgin has none."""
    return [code for code, lang in LANGUAGES.items() if lang.flores]


def sample_sentences(seed: int, n: int = SENTENCES, root: Path = RAW_DIR) -> dict[str, list[str]]:
    """English plus each language, the same n sentence ids in each, picked with the seed."""
    pairs = {lang: {key: (en, text) for key, en, text in flores_pairs(lang, root)} for lang in tax_languages()}
    shared = sorted(set.intersection(*(set(p) for p in pairs.values())), key=lambda k: (len(k), k)) if pairs else []
    keys = random.Random(f"{seed}:token-tax").sample(shared, min(n, len(shared)))
    first = next(iter(pairs.values()), {})
    out = {ENGLISH: [first[k][0] for k in keys]}
    out.update({lang: [p[k][1] for k in keys] for lang, p in pairs.items()})
    return out


def example_index(sentences: dict[str, list[str]], low: int = 90, high: int = 150) -> int:
    """The worked example: the first sampled sentence of everyday length in English, so the page shows a real line."""
    english = sentences.get(ENGLISH, [])
    return next((i for i, text in enumerate(english) if low <= len(text) <= high), 0)

