"""Turns the listings into new candidates: not on the board, not reported before, inside the lookback window."""
from datetime import datetime

from albench.watch.board import Board
from albench.watch.candidates import Candidate, from_hf, from_openrouter, set_tokenizer
from albench.watch.fetch import LANGUAGE_TAGS, Getter, hf_model
from albench.watch.filters import age_days, hf_skip, openrouter_keep


def openrouter_new(catalogue: list[dict], b: Board, seen: dict, lookback: int, now: datetime) -> list[Candidate]:
    found = []
    for m in catalogue:
        if not openrouter_keep(m) or m["id"].lower() in b.slugs or f"openrouter:{m['id']}" in seen:
            continue
        if age_days(m.get("created", 0), now) <= lookback:
            found.append(from_openrouter(m))
    return found


def _found_by(m: dict, on_board: bool) -> str:
    if on_board:
        return "Hugging Face, maker on the board"
    tags = [t for t in LANGUAGE_TAGS if t in m.get("tags", [])]
    return f"Hugging Face, tagged {', '.join(tags)}" if tags else "Hugging Face"


def hf_new(listing: list[dict], b: Board, routed: list[Candidate], seen: dict, lookback: int,
           now: datetime) -> list[Candidate]:
    """Hugging Face models not on the board and not already found through OpenRouter, noise removed."""
    known = b.repos | {c.hf_repo.lower() for c in routed if c.hf_repo}
    found = []
    for m in listing:
        if m["id"].lower() in known or f"hf:{m['id']}" in seen:
            continue
        if not m.get("createdAt") or age_days(m["createdAt"], now) > lookback:
            continue
        on_board = m["id"].split("/")[0] in b.authors
        if not hf_skip(m, on_board):
            found.append(from_hf(m, _found_by(m, on_board)))
    return found


def check_tokenizers(routed: list[Candidate], get: Getter) -> None:
    """For open OpenRouter models, look up the weights repo to see whether the tokenizer is free to fetch."""
    for c in routed:
        if not (c.open_weights and c.hf_repo):
            continue
        try:
            set_tokenizer(c, hf_model(c.hf_repo, get))
        except OSError as err:
            code = getattr(err, "code", None)
            c.tokenizer_note = (f"{c.hf_repo} is gated or not public yet ({code})" if code in (401, 403, 404)
                                else f"could not read {c.hf_repo}: {code or err}")
