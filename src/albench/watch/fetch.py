"""Reads the public model lists, OpenRouter's catalogue and Hugging Face Hub search. No key is sent."""
import json
import urllib.parse
import urllib.request
from collections.abc import Callable

OPENROUTER_MODELS = "https://openrouter.ai/api/v1/models"
HF_API = "https://huggingface.co/api/models"
HF_FIELDS = ("createdAt", "downloads", "likes", "tags", "gated", "safetensors", "siblings", "pipeline_tag")
# Hugging Face language tags searched for: Yoruba, Igbo, Hausa, Nigerian Pidgin, Kiswahili.
LANGUAGE_TAGS = ("yo", "ig", "ha", "pcm", "sw")
# Newest models per search; a day rarely brings more than this per tag or maker.
SEARCH_LIMIT = 100

Getter = Callable[[str], object]


def get_json(url: str, timeout: float = 60.0):
    request = urllib.request.Request(url, headers={"User-Agent": "albench-watch"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        return json.loads(response.read())


def openrouter_models(get: Getter = get_json) -> list[dict]:
    return get(OPENROUTER_MODELS).get("data", [])


def hf_search_url(**params: str) -> str:
    query = {"pipeline_tag": "text-generation", "sort": "createdAt", "direction": "-1", "limit": str(SEARCH_LIMIT)}
    pairs = list((query | params).items()) + [("expand[]", f) for f in HF_FIELDS]
    return f"{HF_API}?{urllib.parse.urlencode(pairs)}"


def hf_models(authors: set[str], get: Getter = get_json) -> list[dict]:
    """New text-generation models tagged with a bench language, plus the newest from each maker on the board."""
    urls = [hf_search_url(filter=tag) for tag in LANGUAGE_TAGS] + [hf_search_url(author=a) for a in sorted(authors)]
    found: dict[str, dict] = {}
    for url in urls:
        for model in get(url):
            found.setdefault(model["id"], model)
    return list(found.values())


def hf_model(repo: str, get: Getter = get_json) -> dict:
    """One repo's gating and file list, to tell whether its tokenizer is free to download."""
    return get(f"{HF_API}/{repo}?" + urllib.parse.urlencode([("expand[]", "gated"), ("expand[]", "siblings")]))
