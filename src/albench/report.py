"""Writes scores as JSON and CSV, and builds the markdown summary tables."""
import csv
import json
from collections import defaultdict
from pathlib import Path

from albench.languages import LANGUAGES
from albench.scoring.metrics import mean

FIELDS = ["model", "task", "lang", "metric", "value", "n"]
KNOWLEDGE_TASKS = ("afrimmlu", "afrixnli", "afrimgsm", "belebele")


def write_scores(rows: list[dict], out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    (out / "scores.json").write_text(json.dumps(rows, ensure_ascii=False, indent=1), encoding="utf-8")
    with open(out / "scores.csv", "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(rows)


def read_scores(out: Path) -> list[dict]:
    return json.loads((out / "scores.json").read_text(encoding="utf-8"))


def pivot(rows: list[dict], tasks: tuple[str, ...], metrics: tuple[str, ...]) -> dict[str, dict[str, float]]:
    """Average the matching rows into {model: {lang: value}}."""
    cells: dict[str, dict[str, list[float]]] = defaultdict(lambda: defaultdict(list))
    for r in rows:
        if r["task"] in tasks and r["metric"] in metrics and r["n"]:
            cells[r["model"]][r["lang"]].append(r["value"])
    return {m: {lang: mean(v) for lang, v in langs.items()} for m, langs in cells.items()}


def markdown_table(title: str, table: dict[str, dict[str, float]], scale: float = 1.0, digits: int = 1) -> str:
    if not table:
        return ""
    langs = [code for code in LANGUAGES if any(code in v for v in table.values())]
    lines = [f"### {title}", "", "| Model | " + " | ".join(langs) + " | Mean |", "|" + "---|" * (len(langs) + 2)]
    for model in sorted(table, key=lambda m: -mean(list(table[m].values()))):
        values = table[model]
        cells = [f"{values[c] * scale:.{digits}f}" if c in values else "n/a" for c in langs]
        lines.append(f"| {model} | " + " | ".join(cells) + f" | {mean(list(values.values())) * scale:.{digits}f} |")
    return "\n".join(lines) + "\n"


def summary_markdown(rows: list[dict]) -> str:
    sections = [
        markdown_table("Knowledge and reasoning, accuracy % (mean of AfriMMLU, AfriXNLI, AfriMGSM, Belebele)",
                       pivot(rows, KNOWLEDGE_TASKS, ("accuracy",)), scale=100),
        markdown_table("Topic classification (MasakhaNEWS), accuracy %", pivot(rows, ("masakhanews",), ("accuracy",)), scale=100),
        markdown_table("Sentiment (AfriSenti), accuracy %", pivot(rows, ("afrisenti",), ("accuracy",)), scale=100),
        markdown_table("Named entities (MasakhaNER 2.0), entity F1 %", pivot(rows, ("masakhaner",), ("f1",)), scale=100),
        markdown_table("Translation, chrF++ English to language", pivot(rows, ("flores",), ("chrf++_en-xx",))),
        markdown_table("Translation, chrF++ language to English", pivot(rows, ("flores",), ("chrf++_xx-en",))),
        markdown_table("Writing, answered in the requested language %", pivot(rows, ("writing",), ("lang_match",)), scale=100),
        markdown_table("AI judge, mean of fluency, correctness, naturalness (1 to 5)",
                       pivot(rows, ("judge",), ("fluency", "correctness", "naturalness")), digits=2),
        markdown_table("Native speaker rating (1 to 5)", pivot(rows, ("human",), ("rating",)), digits=2),
    ]
    return "\n".join(s for s in sections if s)
