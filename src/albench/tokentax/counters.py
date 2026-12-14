"""Free token counters: a model's own tokenizer file from Hugging Face, loaded with the tokenizers library."""
import tomllib
from collections.abc import Callable
import urllib.error
import urllib.request
from pathlib import Path

from albench.env import secret
from albench.tokentax.measure import Counter

SOURCES = Path("config/tokenizers.toml")
STORE = Path("data/tokenizers")


class CounterUnavailable(Exception):
    """The free counter cannot run: the library is missing or the tokenizer file cannot be fetched."""


def _load(path: Path) -> dict:
    return tomllib.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


def tokenizer_sources(path: Path = SOURCES) -> dict[str, str]:
    return {k: v for k, v in _load(path).items() if isinstance(v, str)}


def refusal_fallbacks(path: Path = SOURCES) -> dict[str, str]:
    """Per model, the public tokenizer that counts a sentence its provider refuses to read."""
    return _load(path).get("refusal_fallback", {})


def parse_source(source: str) -> tuple[str, str]:
    """'hf:<owner>/<repo>[:<file>]' as (repo, file); the file defaults to tokenizer.json."""
    if not source.startswith("hf:"):
        raise ValueError(f"unknown tokenizer source {source!r}; expected hf:<owner>/<repo>[:<file>]")
    repo, _, file = source[3:].partition(":")
    return repo, file or "tokenizer.json"


def fetch(repo: str, file: str, store: Path = STORE) -> Path:
    """Downloads one tokenizer file once (never weights); HF_TOKEN goes in a header for gated repos."""
    path = store / repo / file
    if path.exists():
        return path
    request = urllib.request.Request(f"https://huggingface.co/{repo}/resolve/main/{file}")
    if secret("HF_TOKEN"):
        request.add_header("Authorization", f"Bearer {secret('HF_TOKEN')}")
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            data = response.read()
    except (urllib.error.URLError, TimeoutError) as err:
        raise CounterUnavailable(f"cannot fetch {repo}/{file}: {getattr(err, 'code', '') or err}") from err
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(data)
    return path


def _tokenizer(source: str, store: Path):
    try:
        from tokenizers import Tokenizer
    except ImportError as err:
        raise CounterUnavailable("the tokenizers library is not installed") from err
    return Tokenizer.from_file(str(fetch(*parse_source(source), store=store)))


def hf_counter(source: str, store: Path = STORE) -> Counter:
    tok = _tokenizer(source, store)
    return lambda text: len(tok.encode(text, add_special_tokens=False).ids)


def hf_pieces(source: str, store: Path = STORE) -> Callable[[str], list[str]]:
    """The text each token covers, from the tokenizer's character offsets, for showing a sentence split into tokens."""
    tok = _tokenizer(source, store)
    return lambda text: [text[a:b] for a, b in tok.encode(text, add_special_tokens=False).offsets]
