"""The paid counter for models with no public tokenizer: one OpenRouter call per sentence with a one-token answer,
the sentence's tokens being the prompt count less the chat wrapper's own tokens."""
import hashlib
import json
from pathlib import Path

from albench.client import ChatClient
from albench.config import BenchConfig, Model
from albench.scoring.usage import price
from albench.tokentax.measure import Counter

PROBE = "."
CACHE = Path("cache/tokentax")


def wrapper_tokens(client: ChatClient, temperature: float) -> int:
    """Tokens the chat format adds around a message, from a one-character prompt."""
    return client.complete([{"role": "user", "content": PROBE}], 1, temperature).input_tokens - 1


def _key(text: str) -> str:
    return hashlib.sha256(text.encode()).hexdigest()


def _saved(model: str, cache: Path) -> dict[str, int]:
    path = cache / f"{model}.json"
    return json.loads(path.read_text()) if path.exists() else {}


def refused(model: str, cache: Path = CACHE) -> list[str]:
    """Sentences (by hash) the provider refused, counted with the fallback tokenizer instead."""
    path = cache / f"{model}.refused.json"
    return json.loads(path.read_text()) if path.exists() else []


def _ask(client: ChatClient, temperature: float, text: str, overhead: int, fallback: Counter | None, model: str,
         cache: Path) -> int:
    try:
        return max(client.complete([{"role": "user", "content": text}], 1, temperature).input_tokens - overhead, 0)
    except RuntimeError as err:
        if fallback is None or "content_policy" not in str(err):
            raise
        keys = refused(model, cache) + [_key(text)]
        (cache / f"{model}.refused.json").write_text(json.dumps(sorted(set(keys))))
        return fallback(text)


def paid_counter(client: ChatClient, temperature: float, model: str, cache: Path = CACHE,
                 fallback: Counter | None = None) -> Counter:
    """Counts are saved per sentence as they come in, so a stopped run resumes without paying twice.
    A sentence the provider refuses is counted with the fallback tokenizer when one is given."""
    path = cache / f"{model}.json"
    saved = _saved(model, cache)
    overhead: list[int] = []

    def count(text: str) -> int:
        key = _key(text)
        if key not in saved:
            if not overhead:
                overhead.append(wrapper_tokens(client, temperature))
            path.parent.mkdir(parents=True, exist_ok=True)
            saved[key] = _ask(client, temperature, text, overhead[0], fallback, model, cache)
            path.write_text(json.dumps(saved))
        return saved[key]

    return count


def estimate(cfg: BenchConfig, model: Model, sentences: dict[str, list[str]], overhead: int = 12,
             cache: Path = CACHE) -> tuple[int, int, float]:
    """Calls, input tokens and dollars for the sentences not yet counted, from characters per token in the config."""
    saved = _saved(model.name, cache)
    todo = {lang: [t for t in texts if _key(t) not in saved] for lang, texts in sentences.items()}
    if not any(todo.values()):
        return 0, 0, 0.0
    calls, tokens = 1, overhead + 1
    for lang, texts in todo.items():
        per = cfg.chars_per_token.get(lang, 3.0)
        calls += len(texts)
        tokens += sum(int(len(t) / per) + 1 + overhead for t in texts)
    return calls, tokens, price(model, tokens, calls)
