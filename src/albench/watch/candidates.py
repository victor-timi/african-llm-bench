"""One new model as the watch reports it, built from an OpenRouter or Hugging Face listing."""
import re
from dataclasses import dataclass

from albench.watch.filters import params_billions

TOKENIZER_FILE = "tokenizer.json"


@dataclass
class Candidate:
    key: str
    label: str
    maker: str
    open_weights: bool
    link: str
    found_by: str
    created: str
    slug: str = ""
    hf_repo: str = ""
    input_per_million: float | None = None
    output_per_million: float | None = None
    context: int | None = None
    params_b: float | None = None
    tokenizer_free: bool = False
    tokenizer_note: str = ""

    @property
    def name(self) -> str:
        """A config-style model name: the slug or repo's last part, lower case."""
        tail = (self.slug or self.hf_repo).split("/")[-1].lower()
        return re.sub(r"[^a-z0-9.]+", "-", tail).strip("-")

    @property
    def routed(self) -> bool:
        return bool(self.slug)


def _per_million(value) -> float | None:
    try:
        price = float(value)
    except (TypeError, ValueError):
        return None
    return round(price * 1_000_000, 4) if price >= 0 else None


def from_openrouter(m: dict) -> Candidate:
    maker, _, label = m.get("name", m["id"]).partition(": ")
    pricing = m.get("pricing") or {}
    created = m.get("created", 0)
    return Candidate(
        key=f"openrouter:{m['id']}", label=label or maker, maker=maker if label else m["id"].split("/")[0],
        open_weights=bool(m.get("hugging_face_id")), link=f"https://openrouter.ai/{m['id']}", found_by="OpenRouter",
        created=str(created), slug=m["id"], hf_repo=m.get("hugging_face_id") or "",
        input_per_million=_per_million(pricing.get("prompt")), output_per_million=_per_million(pricing.get("completion")),
        context=m.get("context_length"),
    )


def from_hf(m: dict, found_by: str) -> Candidate:
    owner, _, repo = m["id"].partition("/")
    c = Candidate(
        key=f"hf:{m['id']}", label=repo, maker=owner, open_weights=True, link=f"https://huggingface.co/{m['id']}",
        found_by=found_by, created=m.get("createdAt", ""), hf_repo=m["id"], params_b=params_billions(m),
    )
    set_tokenizer(c, m)
    return c


def set_tokenizer(c: Candidate, listing: dict) -> None:
    """Free when the repo is not gated and has a tokenizer.json, so the token tax can count it at no cost."""
    files = {s.get("rfilename") for s in listing.get("siblings") or []}
    gated = listing.get("gated", False)
    c.tokenizer_free = gated is False and TOKENIZER_FILE in files
    if gated:
        c.tokenizer_note = f"gated ({gated}): request access before counting"
    elif TOKENIZER_FILE not in files:
        c.tokenizer_note = "no tokenizer.json in the repo"
