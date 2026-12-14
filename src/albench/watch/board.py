"""What is already on the board, read from config/bench.toml and config/tokenizers.toml."""
from dataclasses import dataclass, field

from albench.config import BenchConfig
from albench.tokentax.counters import parse_source


@dataclass
class Board:
    # OpenRouter slugs and Hugging Face repos already configured, lower case.
    slugs: set[str] = field(default_factory=set)
    repos: set[str] = field(default_factory=set)
    # OpenRouter maker prefixes and Hugging Face owners of models on the board.
    makers: set[str] = field(default_factory=set)
    authors: set[str] = field(default_factory=set)


def board(cfg: BenchConfig, tokenizers: dict[str, str]) -> Board:
    routed = [m.slug for m in cfg.models + [cfg.judge] if m.endpoint == "openrouter"]
    repos = [parse_source(source)[0] for source in tokenizers.values()]
    return Board(
        slugs={s.lower() for s in routed},
        repos={r.lower() for r in repos},
        makers={s.split("/")[0].lower() for s in routed},
        authors={r.split("/")[0] for r in repos},
    )


def add_routed_repos(b: Board, catalogue: list[dict]) -> None:
    """Hugging Face repos behind the board's OpenRouter models count as known too."""
    for m in catalogue:
        if m.get("id", "").lower() in b.slugs and m.get("hugging_face_id"):
            b.repos.add(m["hugging_face_id"].lower())
