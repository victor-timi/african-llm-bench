"""Writes the Hugging Face release files into hf/out/: leaderboard, scores, writing and token tax as CSV.

Only aggregate numbers leave the repository: no prompts, answers, item ids, dataset text, seed or key.
Usage: python hf/export.py [--root REPO] [--results results/combined] [--out hf/out]
"""
import argparse
import csv
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WRITING_TASKS = {"writing", "judge"}
SCORE_COLUMNS = ["model", "task", "split", "lang", "metric", "value", "n"]
BOARD_COLUMNS = ["model", "label", "org", "open_weights", "thinking", "rank", "overall", "overall_se", "group", "lang",
                 "score", "se", "cost_per_1k_answers_usd", "no_answer_pct"]
TAX_MEASURES = ("tokens_per_sentence", "ratio", "tokens_per_word", "chars_per_token", "lone_marks", "words_in_window")
TAX_COLUMNS = ["model", "label", "org", "open_weights", "status", "method", "sentences", "window", "lang", *TAX_MEASURES,
               "usd_per_1k_sentences"]


def _read(path: Path, default: object) -> object:
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else default


def score_rows(rows: list[dict]) -> tuple[list[dict], list[dict]]:
    """Task score rows and writing rows, with the held-out tag moved to its own column; the judge's own usage is dropped."""
    tasks, writing = [], []
    for r in rows:
        if r["model"].startswith("judge:"):
            continue
        task, _, split = r["task"].partition(":")
        out = {"model": r["model"], "task": task, "split": split or "all", "lang": r["lang"],
               "metric": r["metric"], "value": r["value"], "n": r.get("n")}
        (writing if task in WRITING_TASKS else tasks).append(out)
    return tasks, writing


def _board_row(m: dict, group: str, lang: str, cell: dict | None) -> dict:
    overall = m.get("overall") or {}
    return {"model": m["name"], "label": m.get("label"), "org": m.get("org"), "open_weights": m.get("open_weights"),
            "thinking": m.get("thinking"), "rank": m.get("rank"), "overall": overall.get("score"), "overall_se": overall.get("se"),
            "group": group, "lang": lang, "score": (cell or {}).get("score"), "se": (cell or {}).get("se"),
            "cost_per_1k_answers_usd": m.get("usage", {}).get("cost_per_1k"), "no_answer_pct": m.get("usage", {}).get("no_answer_pct")}


def board_rows(board: dict) -> list[dict]:
    """One row per model, group and language on the 0 to 100 scale, plus "all" rows for each group and language."""
    out = []
    for m in board.get("models", []):
        out.append(_board_row(m, "all", "all", m.get("overall")))
        for group, cells in (m.get("cells") or {}).items():
            out += [_board_row(m, group, lang, cell) for lang, cell in cells.items() if cell]
            out.append(_board_row(m, group, "all", (m.get("groups") or {}).get(group)))
        out += [_board_row(m, "all", lang, cell) for lang, cell in (m.get("langs") or {}).items() if cell]
    return out


def tax_rows(tax: list[dict]) -> list[dict]:
    """One row per model and language; pending models keep one row with their status and no figures."""
    out = []
    for m in tax:
        base = {k: m.get(k) for k in ("model", "label", "org", "open_weights", "status", "method", "sentences", "window")}
        langs = m.get("languages") or {}
        if not langs:
            out.append(base)
        for lang, v in langs.items():
            out.append({**base, "lang": lang, **{k: v.get(k) for k in TAX_MEASURES},
                        "usd_per_1k_sentences": v.get("usd_per_1k")})
    return out


def write_csv(path: Path, columns: list[str], rows: list[dict]) -> None:
    with path.open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=columns, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(rows)


def load_tax(root: Path) -> list[dict]:
    summary = _read(root / "results/token-tax/summary.json", None)
    return summary if isinstance(summary, list) else _read(root / "web/src/data/token-tax.json", {}).get("models", [])


def export(root: Path, results: str, out: Path) -> dict[str, int]:
    """Write every release file; returns rows written per file."""
    out.mkdir(parents=True, exist_ok=True)
    tasks, writing = score_rows(_read(root / results / "scores.json", []))
    files = {
        "leaderboard.csv": (BOARD_COLUMNS, board_rows(_read(root / "web/src/data/leaderboard.json", {}))),
        "scores.csv": (SCORE_COLUMNS, tasks),
        "writing.csv": (SCORE_COLUMNS, writing),
        "token_tax.csv": (TAX_COLUMNS, tax_rows(load_tax(root))),
    }
    for name, (columns, rows) in files.items():
        write_csv(out / name, columns, rows)
    shutil.copyfile(Path(__file__).resolve().parent / "README.md", out / "README.md")
    return {name: len(rows) for name, (_, rows) in files.items()}


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--results", default="results/combined")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "out")
    args = parser.parse_args(argv)
    for name, count in export(args.root, args.results, args.out).items():
        sys.stdout.write(f"{name}: {count} rows\n")
    sys.stdout.write(f"written to {args.out}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
