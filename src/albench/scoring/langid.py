"""Light language identification: character n-gram profiles plus a Nigerian Pidgin rule.

Profiles are built from open text (Belebele passages, CC BY-SA 4.0) for yo, ig,
ha, sw and en with `albench build-langid`, and stored in data/langid/profiles.json.
No public profile source exists for Nigerian Pidgin in the open datasets used
here, so text that scores as English is labelled pcm when Pidgin function words
are frequent enough. Accuracy on short or code-mixed answers is limited; see README.
"""
import json
import math
import re
import unicodedata
from collections import Counter
from pathlib import Path

PROFILE_PATH = Path("data/langid/profiles.json")
NGRAM_SIZES = (1, 2, 3)
PROFILE_SIZE = 3000
PIDGIN_STRONG = {"dey", "wetin", "una", "abeg", "pikin", "wahala", "sabi", "wey", "comot", "dis", "dat", "di", "im"}
PIDGIN_MIN_STRONG = 0.04


def _normalise(text: str) -> str:
    text = unicodedata.normalize("NFC", text.lower())
    return re.sub(r"[\d\W_]+", " ", text).strip()


def ngrams(text: str) -> Counter:
    counts: Counter = Counter()
    normalised = _normalise(text)
    if not normalised:
        return counts
    padded = f" {normalised} "
    for n in NGRAM_SIZES:
        counts.update(padded[i : i + n] for i in range(len(padded) - n + 1))
    return counts


def build_profiles(samples: dict[str, list[str]], size: int = PROFILE_SIZE) -> dict[str, dict[str, int]]:
    return {lang: dict(ngrams(" ".join(texts)).most_common(size)) for lang, texts in samples.items()}


def _cosine(a: Counter, b: dict[str, int]) -> float:
    dot = sum(v * b.get(k, 0) for k, v in a.items())
    norm = math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values()))
    return dot / norm if norm else 0.0


def pidgin_share(text: str) -> float:
    words = _normalise(text).split()
    return sum(1 for w in words if w in PIDGIN_STRONG) / len(words) if words else 0.0


def identify(text: str, profiles: dict[str, dict[str, int]]) -> tuple[str, dict[str, float]]:
    """Return the best language code and the similarity to every profile."""
    grams = ngrams(text)
    scores = {lang: _cosine(grams, profile) for lang, profile in profiles.items()}
    if not grams or not scores:
        return "unknown", scores
    best = max(scores, key=scores.get)
    if best == "en" and pidgin_share(text) >= PIDGIN_MIN_STRONG:
        best = "pcm"
    return best, scores


def save_profiles(profiles: dict, path: Path = PROFILE_PATH) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(profiles, ensure_ascii=False), encoding="utf-8")


def load_profiles(path: Path = PROFILE_PATH) -> dict[str, dict[str, int]]:
    if not path.exists():
        raise FileNotFoundError(f"{path} not found; run `make download` then `albench build-langid`")
    return json.loads(path.read_text(encoding="utf-8"))
