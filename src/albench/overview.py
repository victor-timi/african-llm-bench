"""One row per model: real cost from token usage, no-answer rate and headline scores, as markdown and CSV."""
import csv
from collections import defaultdict
from pathlib import Path

from albench.languages import LANGUAGES
from albench.report import KNOWLEDGE_TASKS, pivot
from albench.scoring.metrics import mean

# (column, tasks, metrics, scale) for each headline score; the value is the mean over languages.
SCORES = [
    ("knowledge_pct", KNOWLEDGE_TASKS, ("accuracy",), 100),
    ("news_topic_pct", ("masakhanews",), ("accuracy",), 100),
    ("sentiment_pct", ("afrisenti",), ("accuracy",), 100),
    ("ner_f1_pct", ("masakhaner",), ("f1",), 100),
    ("chrf_en_xx", ("flores",), ("chrf++_en-xx",), 1),
    ("chrf_xx_en", ("flores",), ("chrf++_xx-en",), 1),
    ("lang_match_pct", ("writing",), ("lang_match",), 100),
    ("judge_1_to_5", ("judge",), ("fluency", "correctness", "naturalness"), 1),
]
USAGE = ("input_tokens", "output_tokens", "reasoning_tokens", "cost_usd")
FIELDS = ["model", *USAGE, "no_answer_pct", *[s[0] for s in SCORES]]


def _usage(rows: list[dict]) -> dict[str, dict[str, float]]:
    totals: dict[str, dict[str, float]] = defaultdict(lambda: defaultdict(float))
    answered: dict[str, list[float]] = defaultdict(lambda: [0.0, 0.0])
    for r in rows:
        if r["metric"] in USAGE:
            totals[r["model"]][r["metric"]] += r["value"]
        elif r["metric"] == "no_answer_rate":
            answered[r["model"]][0] += r["value"] * r["n"]
            answered[r["model"]][1] += r["n"]
    for model, (missing, n) in answered.items():
        totals[model]["no_answer_pct"] = 100 * missing / n if n else 0.0
    return totals


def model_overview(rows: list[dict]) -> list[dict]:
    """Rows sorted by knowledge score; judge usage appears as its own row."""
    table = _usage(rows)
    for column, tasks, metrics, scale in SCORES:
        for model, langs in pivot(rows, tasks, metrics).items():
            table[model][column] = mean(list(langs.values())) * scale
    out = []
    for model, values in table.items():
        entry = {"model": model}
        entry.update({f: round(values[f], 6 if f == "cost_usd" else 2) if f in values else None for f in FIELDS[1:]})
        out.append(entry)
    return sorted(out, key=lambda e: -(e["knowledge_pct"] or 0))


def write_overview_csv(overview: list[dict], out: Path) -> Path:
    path = out / "models.csv"
    with open(path, "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDS)
        writer.writeheader()
        writer.writerows(overview)
    return path


def _cell(value, digits: int = 1) -> str:
    return "n/a" if value is None else f"{value:,.{digits}f}"


def overview_markdown(overview: list[dict]) -> str:
    if not overview:
        return ""
    header = ["Model", "Cost USD", "Output tok", "Thinking tok", "No answer %", "Knowledge %", "News topic %",
              "Sentiment %", "NER F1 %", "chrF++ en-xx", "chrF++ xx-en", "Right language %", "Judge 1 to 5"]
    lines = ["### Per model: real cost, no-answer rate and scores", "",
             "| " + " | ".join(header) + " |", "|" + "---|" * len(header)]
    for e in overview:
        cells = [e["model"], _cell(e["cost_usd"], 4), _cell(e["output_tokens"], 0), _cell(e["reasoning_tokens"], 0),
                 _cell(e["no_answer_pct"])] + [_cell(e[c], 2 if c == "judge_1_to_5" else 1) for c, *_ in SCORES]
        lines.append("| " + " | ".join(cells) + " |")
    return "\n".join(lines) + "\n"


def no_answer_markdown(rows: list[dict]) -> str:
    """No-answer % per model and task (rows) and language (columns)."""
    cells: dict[str, dict[str, float]] = defaultdict(dict)
    for r in rows:
        if r["metric"] == "no_answer_rate" and r["n"]:
            cells[f"{r['model']} / {r['task']}"][r["lang"]] = r["value"] * 100
    if not cells:
        return ""
    langs = [code for code in LANGUAGES if any(code in v for v in cells.values())]
    lines = ["### No answer %, by model, task and language (empty reply or cut off by the output limit)", "",
             "| Model / task | " + " | ".join(langs) + " |", "|" + "---|" * (len(langs) + 1)]
    for key in sorted(cells):
        lines.append(f"| {key} | " + " | ".join(_cell(cells[key].get(c)) for c in langs) + " |")
    return "\n".join(lines) + "\n"
