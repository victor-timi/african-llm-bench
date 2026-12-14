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


def paid_counter(client: ChatClient, temperature: float, model: str, cache: Path = CACHE) -> Counter:
    """Counts are saved per sentence as they come in, so a stopped run resumes without paying twice."""
    path = cache / f"{model}.json"
    saved: dict[str, int] = json.loads(path.read_text()) if path.exists() else {}
    overhead: list[int] = []

    def count(text: str) -> int:
        key = hashlib.sha256(text.encode()).hexdigest()
        if key not in saved:
            if not overhead:
                overhead.append(wrapper_tokens(client, temperature))
            saved[key] = max(client.complete([{"role": "user", "content": text}], 1, temperature).input_tokens - overhead[0], 0)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(saved))
        return saved[key]

    return count


def estimate(cfg: BenchConfig, model: Model, sentences: dict[str, list[str]], overhead: int = 12) -> tuple[int, int, float]:
    """Calls, input tokens and dollars for counting these sentences, from characters per token in the config."""
    calls, tokens = 1, overhead + 1
    for lang, texts in sentences.items():
        per = cfg.chars_per_token.get(lang, 3.0)
        calls += len(texts)
        tokens += sum(int(len(t) / per) + 1 + overhead for t in texts)
    return calls, tokens, price(model, tokens, calls)
