"""Reads the downloaded dataset files into plain dictionaries."""
import ast
import csv
import json
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.languages import get_language


class DatasetMissing(FileNotFoundError):
    pass


def _require(path: Path) -> Path:
    if not path.exists():
        raise DatasetMissing(f"{path} not found; run `make download` first")
    return path


def read_tsv(path: Path) -> list[dict]:
    csv.field_size_limit(10_000_000)  # MasakhaNEWS article bodies exceed the default limit
    with open(_require(path), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def read_jsonl(path: Path) -> list[dict]:
    with open(_require(path), encoding="utf-8") as f:
        return [json.loads(line) for line in f if line.strip()]


def irokobench_rows(name: str, lang: str, root: Path = RAW_DIR) -> list[dict]:
    code = get_language(lang).irokobench
    if code is None:
        return []
    return read_tsv(root / name / code / "test.tsv")


def parse_choices(raw: str) -> list[str]:
    """AfriMMLU stores the four options as a Python list literal."""
    choices = ast.literal_eval(raw)
    if not isinstance(choices, list) or len(choices) != 4:
        raise ValueError(f"Expected four choices, got {raw!r}")
    return [str(c) for c in choices]


def belebele_rows(lang: str, root: Path = RAW_DIR) -> list[dict]:
    code = get_language(lang).belebele
    return read_jsonl(root / "belebele" / f"{code}.jsonl") if code else []


def flores_pairs(lang: str, root: Path = RAW_DIR) -> list[tuple[str, str, str]]:
    """Return (id, english, target) sentence triples from FLORES+ devtest."""
    code = get_language(lang).flores
    if code is None:
        return []
    english = read_jsonl(root / "flores" / "eng_Latn.jsonl")
    target = read_jsonl(root / "flores" / f"{code}.jsonl")
    target_by_id = {str(row.get("id", i)): row["text"] for i, row in enumerate(target)}
    pairs = []
    for i, row in enumerate(english):
        key = str(row.get("id", i))
        if key in target_by_id:
            pairs.append((key, row["text"], target_by_id[key]))
    return pairs


def _masakhane_dir(dataset: str, lang: str, root: Path) -> Path | None:
    code = get_language(lang).masakhane
    return root / dataset / code if code else None


def news_rows(lang: str, root: Path = RAW_DIR) -> tuple[list[str], list[dict]]:
    """MasakhaNEWS test rows (category, headline, text) and the language's topic labels."""
    folder = _masakhane_dir("masakhanews", lang, root)
    if folder is None:
        return [], []
    labels = _require(folder / "labels.txt").read_text(encoding="utf-8").split()
    return labels, read_tsv(folder / "test.tsv")


def afrisenti_rows(lang: str, root: Path = RAW_DIR) -> list[dict]:
    """AfriSenti test rows: tweet and label (positive, neutral or negative)."""
    folder = _masakhane_dir("afrisenti", lang, root)
    return read_tsv(folder / "test.tsv") if folder else []


def conll_sentences(lang: str, root: Path = RAW_DIR) -> list[tuple[list[str], list[str]]]:
    """MasakhaNER 2.0 test sentences as (tokens, BIO tags); blank lines separate sentences."""
    folder = _masakhane_dir("masakhaner", lang, root)
    if folder is None:
        return []
    sentences, tokens, tags = [], [], []
    for line in _require(folder / "test.txt").read_text(encoding="utf-8").splitlines() + [""]:
        parts = line.split()
        if len(parts) >= 2:
            tokens.append(parts[0])
            tags.append(parts[-1])
        elif tokens:
            sentences.append((tokens, tags))
            tokens, tags = [], []
    return sentences
