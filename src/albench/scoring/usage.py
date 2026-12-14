"""No-answer detection, and token usage and dollar cost per model, task and language."""
from albench.client import Completion
from albench.config import Model
from albench.scoring.parse import strip_reasoning
from albench.scoring.task_scores import row

USAGE_METRICS = ("input_tokens", "output_tokens", "reasoning_tokens", "cost_usd")


def price(model: Model, input_tokens: int, output_tokens: int) -> float:
    """USD for the given tokens at the config prices. Thinking tokens are billed inside output_tokens."""
    return (input_tokens * model.input_per_million + output_tokens * model.output_per_million) / 1_000_000


def is_no_answer(completion: Completion) -> bool:
    """True when the model gave no visible answer or was cut off by the output limit."""
    return completion.finish_reason == "length" or not strip_reasoning(completion.text)


def usage_record(completion: Completion) -> dict:
    return {
        "input_tokens": completion.input_tokens,
        "output_tokens": completion.output_tokens,
        "reasoning_tokens": completion.reasoning_tokens,
        "finish_reason": completion.finish_reason,
    }


def usage_rows(name: str, model: Model, task: str, lang: str, records: list[dict]) -> list[dict]:
    """One row per usage metric (sums) plus the no-answer rate, for records that carry `usage`."""
    n = len(records)
    totals = {m: sum(r["usage"][m] for r in records) for m in USAGE_METRICS[:3]}
    totals["cost_usd"] = price(model, totals["input_tokens"], totals["output_tokens"])
    no_answer = sum(1 for r in records if r["no_answer"]) / n if n else 0.0
    rows = [row(name, task, lang, metric, float(value), n, digits=6) for metric, value in totals.items()]
    rows.append(row(name, task, lang, "no_answer_rate", no_answer, n))
    return rows
