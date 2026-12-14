"""Models counted for the token tax only: open tokenizers outside the bench's model list, never sent a paid call."""
import tomllib
from pathlib import Path

from albench.config import Model

EXTRA = Path("config/tokentax-extra.toml")


def extra_models(path: Path = EXTRA) -> tuple[list[Model], dict[str, str]]:
    """The extra models and their tokenizer sources; empty when the file is missing."""
    if not path.exists():
        return [], {}
    entries = tomllib.loads(path.read_text(encoding="utf-8")).get("models", [])
    models = [Model(name=e["name"], endpoint="tokenizer-only", slug="", input_per_million=float(e.get("input_per_million", 0)),
                    output_per_million=0.0, label=e.get("label", ""), org=e.get("org", ""), open_weights=True) for e in entries]
    return models, {e["name"]: e["tokenizer"] for e in entries}


def with_extras(models: list[Model], sources: dict[str, str], path: Path = EXTRA) -> tuple[list[Model], dict[str, str]]:
    """Adds the extra models the bench list does not already have; their tokenizer sources join the free counter's."""
    extra, extra_sources = extra_models(path)
    known = {m.name for m in models}
    added = [m for m in extra if m.name not in known]
    return models + added, {**sources, **{m.name: extra_sources[m.name] for m in added}}
