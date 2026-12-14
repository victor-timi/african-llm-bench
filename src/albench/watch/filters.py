"""Noise rules: which listed models are worth reporting.

Hugging Face, skipped:
- quantised repacks: a GGUF, AWQ, GPTQ, EXL2, MLX, bitsandbytes, FP8 or 4/8-bit marker in the name or tags,
  or a `base_model:quantized:` tag;
- adapters: LoRA, PEFT or a `base_model:adapter:` tag;
- tiny models: under 1B parameters, or a finetune or merge (`base_model:finetune:` or `base_model:merge:` tag)
  under 3B; size comes from the listed safetensors total, and a model with no listed size is kept;
- quiet models: fewer than 100 downloads and fewer than 5 likes, unless the maker is on the board.
  Quiet models are not marked seen, so they are looked at again until they pass or age out.
OpenRouter, skipped: variants (`:free`, `:batch`), `~` aliases, routers, models that output images or audio.
Both: older than the lookback window.
"""
import re
from datetime import datetime, timezone

REPACK_MARKERS = {"gguf", "awq", "gptq", "exl2", "exl3", "mlx", "bnb", "4bit", "8bit", "fp8", "int4", "int8",
                  "nvfp4", "mxfp4", "quantized", "imatrix"}
ADAPTER_TAGS = {"lora", "peft", "adapter"}
TINY_BILLIONS = 1.0
TINY_DERIVATIVE_BILLIONS = 3.0
MIN_DOWNLOADS = 100
MIN_LIKES = 5
LOOKBACK_DAYS = 30


def _words(text: str) -> set[str]:
    return set(re.split(r"[-_./\s]+", text.lower()))


def is_repack(m: dict) -> bool:
    tags = {t.lower() for t in m.get("tags", [])}
    if any(t.startswith("base_model:quantized:") for t in tags):
        return True
    return bool(REPACK_MARKERS & (tags | _words(m["id"])))


def is_adapter(m: dict) -> bool:
    tags = {t.lower() for t in m.get("tags", [])}
    return bool(ADAPTER_TAGS & tags) or any(t.startswith("base_model:adapter:") for t in tags)


def params_billions(m: dict) -> float | None:
    total = (m.get("safetensors") or {}).get("total")
    return total / 1e9 if total else None


def is_tiny(m: dict) -> bool:
    size = params_billions(m)
    if size is None:
        return False
    derived = any(t.startswith(("base_model:finetune:", "base_model:merge:")) for t in m.get("tags", []))
    return size < (TINY_DERIVATIVE_BILLIONS if derived else TINY_BILLIONS)


def is_quiet(m: dict) -> bool:
    return m.get("downloads", 0) < MIN_DOWNLOADS and m.get("likes", 0) < MIN_LIKES


def age_days(created: str | int | float, now: datetime) -> float:
    """Days since `created`, an ISO time (Hugging Face) or Unix seconds (OpenRouter)."""
    if isinstance(created, (int, float)):
        when = datetime.fromtimestamp(created, timezone.utc)
    else:
        when = datetime.fromisoformat(created.replace("Z", "+00:00"))
    return (now - when).total_seconds() / 86400


def hf_skip(m: dict, on_board: bool) -> str:
    """Why a Hugging Face model is not reported, or an empty string when it is worth a look."""
    if is_repack(m):
        return "quantised repack"
    if is_adapter(m):
        return "adapter"
    if is_tiny(m):
        return "tiny"
    if not on_board and is_quiet(m):
        return "quiet"
    return ""


def openrouter_keep(m: dict) -> bool:
    slug = m.get("id", "")
    outputs = set((m.get("architecture") or {}).get("output_modalities") or ["text"])
    return (":" not in slug and not slug.startswith(("~", "openrouter/"))
            and "text" in outputs and not outputs & {"image", "audio"})
