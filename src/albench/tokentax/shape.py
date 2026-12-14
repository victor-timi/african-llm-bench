"""How a tokenizer cuts each language beyond the raw count: tokens per word, characters per token, the share of tokens that
are a lone tone mark or accent, and how many words fit in a context window."""
import unicodedata

WINDOW = 128_000


def lone_mark(piece: str) -> bool:
    """A token that is nothing but combining marks, such as a Yorùbá tone mark split off its vowel."""
    text = piece.strip()
    return bool(text) and all(unicodedata.category(c).startswith("M") for c in text)


def shape(texts: list[str], counts: list[int], pieces: list[list[str]] | None = None, window: int = WINDOW) -> dict:
    tokens = sum(counts)
    words = sum(len(t.split()) for t in texts)
    chars = sum(len(t) for t in texts)
    per_word = tokens / words if words else 0.0
    out = {
        "tokens_per_word": round(per_word, 3),
        "chars_per_token": round(chars / tokens, 3) if tokens else None,
        "words_in_window": int(window / per_word) if per_word else None,
        "lone_marks": None,
    }
    if pieces is not None and tokens:
        out["lone_marks"] = round(sum(lone_mark(p) for ps in pieces for p in ps) / tokens, 4)
    return out
