"""Loads config/bench.toml into typed objects."""
import tomllib
from dataclasses import dataclass, field
from pathlib import Path

from albench.env import private_setting

DEFAULT_CONFIG = Path("config/bench.toml")
DEFAULT_MAX_TOKENS = 4096


@dataclass(frozen=True)
class Endpoint:
    name: str
    base_url: str
    api_key_env: str
    api_key_optional: bool = False
    timeout_s: float = 120.0


@dataclass(frozen=True)
class Model:
    name: str
    endpoint: str
    slug: str
    input_per_million: float
    output_per_million: float
    confirmed: bool = False
    reasoning_tokens_per_item: int = 0
    # OpenRouter `reasoning` request object; empty means the field is not sent.
    reasoning: dict = field(default_factory=dict, hash=False)
    label: str = ""
    org: str = ""
    open_weights: bool = False
    # OpenRouter has a half-price batch variant of this model.
    batch: bool = False


@dataclass
class BenchConfig:
    endpoints: dict[str, Endpoint]
    models: list[Model]
    judge: Model
    temperature: float = 0.0
    max_tokens: dict[str, int] = field(default_factory=dict)
    chars_per_token: dict[str, float] = field(default_factory=dict)
    expected_output_tokens: dict[str, int] = field(default_factory=dict)
    fallback_items: dict[str, int] = field(default_factory=dict)
    sample_seed: int = 0
    # Private key that picks the held-out items; empty means no held-out split.
    holdout_salt: str = ""
    # Total OpenRouter spend in USD a run may reach; None means no cap.
    spend_cap_usd: float | None = None

    def model(self, name: str) -> Model:
        for m in self.models + [self.judge]:
            if m.name == name:
                return m
        raise ValueError(f"No model named {name!r} in config")

    def max_tokens_for(self, task: str) -> int:
        """Output budget for one call, thinking included."""
        return self.max_tokens.get(task, self.max_tokens.get("default", DEFAULT_MAX_TOKENS))


def _model(raw: dict, default_reasoning: dict) -> Model:
    return Model(
        name=raw["name"],
        endpoint=raw["endpoint"],
        slug=raw["slug"],
        input_per_million=float(raw.get("input_per_million", 0.0)),
        output_per_million=float(raw.get("output_per_million", 0.0)),
        confirmed=bool(raw.get("confirmed", False)),
        reasoning_tokens_per_item=int(raw.get("reasoning_tokens_per_item", 0)),
        reasoning=dict(raw.get("reasoning", default_reasoning)),
        label=str(raw.get("label", raw["name"])),
        org=str(raw.get("org", "")),
        open_weights=bool(raw.get("open_weights", False)),
        batch=bool(raw.get("batch", False)),
    )


def _max_tokens(raw) -> dict[str, int]:
    """`max_tokens` is either one number for every task or a table by task with a `default`."""
    if isinstance(raw, dict):
        return {task: int(value) for task, value in raw.items()}
    return {"default": int(raw)}


SPEND_CAP_ENV = "ALBENCH_SPEND_CAP_USD"
SAMPLE_SEED_ENV = "ALBENCH_SAMPLE_SEED"
HOLDOUT_SALT_ENV = "ALBENCH_HOLDOUT_SALT"


def _sample_seed(run: dict) -> int:
    """The seed from the private env file, so the published sample cannot be redrawn; the config value is a fallback."""
    value = private_setting(SAMPLE_SEED_ENV)
    return int(value) if value else int(run.get("sample_seed", 0))


def _spend_cap(run: dict) -> float | None:
    """The cap from the config, else from the private env file (it reflects the owner's account balance)."""
    if "spend_cap_usd" in run:
        return float(run["spend_cap_usd"])
    value = private_setting(SPEND_CAP_ENV)
    return float(value) if value else None


def parse_config(raw: dict) -> BenchConfig:
    endpoints = {
        name: Endpoint(name, e["base_url"], e["api_key_env"], bool(e.get("api_key_optional", False)), float(e.get("timeout_s", 120.0)))
        for name, e in raw.get("endpoints", {}).items()
    }
    run = raw.get("run", {})
    default_reasoning = dict(run.get("reasoning", {}))
    models = [_model(m, default_reasoning) for m in raw.get("models", [])]
    judge = _model(raw["judge"], default_reasoning)
    for m in models + [judge]:
        if m.endpoint not in endpoints and m.endpoint != "mock":
            raise ValueError(f"Model {m.name!r} uses unknown endpoint {m.endpoint!r}")
    return BenchConfig(
        endpoints=endpoints,
        models=models,
        judge=judge,
        temperature=float(run.get("temperature", 0.0)),
        max_tokens=_max_tokens(run.get("max_tokens", DEFAULT_MAX_TOKENS)),
        chars_per_token=dict(run.get("chars_per_token", {})),
        expected_output_tokens=dict(run.get("expected_output_tokens", {})),
        fallback_items=dict(run.get("fallback_items", {})),
        sample_seed=_sample_seed(run),
        holdout_salt=private_setting(HOLDOUT_SALT_ENV),
        spend_cap_usd=_spend_cap(run),
    )


def load_config(path: Path = DEFAULT_CONFIG) -> BenchConfig:
    with open(path, "rb") as f:
        return parse_config(tomllib.load(f))
