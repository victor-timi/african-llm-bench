"""Disk cache of model responses keyed by model and item, so reruns never pay twice."""
import hashlib
import json
import re
from pathlib import Path

from albench.client import Completion
from albench.config import BenchConfig, Model
from albench.tasks.base import Item

DEFAULT_CACHE_DIR = Path("cache")


def prompt_hash(slug: str, messages: list[dict], max_tokens: int, temperature: float, reasoning: dict | None = None) -> str:
    parts = [slug, messages, max_tokens, temperature] + ([reasoning] if reasoning else [])
    payload = json.dumps(parts, ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(payload.encode()).hexdigest()


def item_key(cfg: BenchConfig, model: Model, item: Item) -> str:
    """The cache key for one model answering one item with the configured request settings."""
    return prompt_hash(model.slug, item.messages, cfg.max_tokens_for(item.task), cfg.temperature, model.reasoning)


def _safe(part: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]", "_", part)


class ResponseCache:
    def __init__(self, root: Path = DEFAULT_CACHE_DIR):
        self.root = root

    def path(self, model_name: str, task: str, lang: str, item_id: str) -> Path:
        return self.root / _safe(model_name) / _safe(task) / _safe(lang) / f"{_safe(item_id)}.json"

    def get(self, model_name: str, task: str, lang: str, item_id: str, key: str) -> Completion | None:
        """Return the cached completion, or None when absent or made from a different prompt."""
        path = self.path(model_name, task, lang, item_id)
        if not path.exists():
            return None
        entry = json.loads(path.read_text(encoding="utf-8"))
        if entry.get("prompt_hash") != key:
            return None
        return Completion(
            entry["text"], entry["input_tokens"], entry["output_tokens"],
            entry.get("finish_reason", ""), entry.get("reasoning_tokens", 0),
        )

    def put(self, model_name: str, task: str, lang: str, item_id: str, key: str, completion: Completion) -> None:
        path = self.path(model_name, task, lang, item_id)
        path.parent.mkdir(parents=True, exist_ok=True)
        entry = {
            "prompt_hash": key,
            "text": completion.text,
            "input_tokens": completion.input_tokens,
            "output_tokens": completion.output_tokens,
            "finish_reason": completion.finish_reason,
            "reasoning_tokens": completion.reasoning_tokens,
        }
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(entry, ensure_ascii=False, indent=1), encoding="utf-8")
        tmp.replace(path)
