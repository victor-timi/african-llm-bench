"""Turns score rows into normalised cells per model, group and language, then language, group and overall means."""
from collections import defaultdict

from albench.scoring.metrics import mean
from albench.site.groups import GROUPS, Group, normalise, normalised_se

Score = dict[str, float | None]
Z95 = 1.96


def _index(rows: list[dict]) -> dict[tuple[str, str, str, str], tuple[float, int]]:
    return {(r["model"], r["task"], r["lang"], r["metric"]): (float(r["value"]), int(r["n"])) for r in rows if r["n"]}


def combine(scores: list[Score]) -> Score | None:
    """Mean of the scores; the standard error combines only the parts that have one."""
    present = [s for s in scores if s and s["score"] is not None]
    if not present:
        return None
    errors = [s["se"] for s in present if s.get("se") is not None]
    se = (sum(e * e for e in errors) ** 0.5) / len(present) if errors else None
    return {"score": round(mean([s["score"] for s in present]), 2), "se": None if se is None else round(se, 2)}


def _group_cell(index: dict, model: str, group: Group, lang: str) -> Score | None:
    parts = []
    for part in group.parts:
        found = [index[(model, part.task, lang, m)] for m in part.metrics if (model, part.task, lang, m) in index]
        if not found:
            continue
        raw = mean([v for v, _ in found])
        n = min(n for _, n in found)
        parts.append({"score": normalise(part, lang, raw), "se": normalised_se(part, lang, raw, n)})
    return combine(parts)


def model_cells(rows: list[dict], model: str, langs: list[str]) -> dict[str, dict[str, Score | None]]:
    """{group: {lang: score}} for one model."""
    index = _index(rows)
    return {g.key: {lang: _group_cell(index, model, g, lang) for lang in langs} for g in GROUPS}


def summarise_cells(cells: dict[str, dict[str, Score | None]], langs: list[str]) -> dict:
    """Language means over groups, group means over languages, and the overall mean over languages."""
    by_lang = {lang: combine([cells[g][lang] for g in cells]) for lang in langs}
    by_group = {g: combine(list(cells[g].values())) for g in cells}
    return {"langs": by_lang, "groups": by_group, "overall": combine(list(by_lang.values()))}


def tied_ranks(overall: dict[str, Score | None]) -> dict[str, int | None]:
    """Rank = 1 + the number of models whose 95% range sits wholly above this one's, so overlapping models tie."""
    def bounds(s: Score) -> tuple[float, float]:
        margin = Z95 * (s["se"] or 0.0)
        return s["score"] - margin, s["score"] + margin

    scored = {m: bounds(s) for m, s in overall.items() if s}
    return {m: (1 + sum(1 for o, (low, _) in scored.items() if o != m and low > scored[m][1]) if m in scored else None)
            for m in overall}


def usage(rows: list[dict], model: str) -> dict[str, float]:
    """Cost, items answered, thinking tokens and no-answer share for one model, judge calls excluded."""
    totals: dict[str, float] = defaultdict(float)
    for r in rows:
        if r["model"] != model or r["task"] == "judge":
            continue
        if r["metric"] in ("cost_usd", "reasoning_tokens", "output_tokens"):
            totals[r["metric"]] += r["value"]
        elif r["metric"] == "no_answer_rate":
            totals["items"] += r["n"]
            totals["missing"] += r["value"] * r["n"]
    items = totals["items"] or 1
    return {
        "items": int(totals["items"]),
        "cost_usd": round(totals["cost_usd"], 4),
        "cost_per_1k": round(1000 * totals["cost_usd"] / items, 4),
        "thinking_per_item": round(totals["reasoning_tokens"] / items, 1),
        "output_per_item": round(totals["output_tokens"] / items, 1),
        "no_answer_pct": round(100 * totals["missing"] / items, 2),
    }
