"""Run cost and time for a candidate, from the bench's own estimate (albench.estimate) at the candidate's price.

Token counts are the same for every model (they come from prompt length and the configured expected output),
so they are worked out once per run size and priced per candidate. Thinking tokens are not counted until a
`--limit 5` run measures them. Time is a rough guide: 2 seconds per call plus 50 output tokens a second,
spread over the runner's parallel requests.
"""
from dataclasses import dataclass, fields

from albench.config import BenchConfig, Model
from albench.estimate import Estimate, estimate_judge, estimate_model
from albench.languages import LANGUAGES
from albench.runner import RunOptions
from albench.scoring.usage import price
from albench.tasks.registry import BUILDERS

# Items per task and language in the published run (--limit 50); None is every item.
RUN_SIZES = {"published sample": 50, "full datasets": None}
SECONDS_PER_CALL = 2.0
OUTPUT_TOKENS_PER_SECOND = 50.0
WORKERS = next(f.default for f in fields(RunOptions) if f.name == "workers")


@dataclass
class RunCost:
    size: str
    items: int
    cost_usd: float
    judge_usd: float
    hours: float


def sizes(cfg: BenchConfig, **roots) -> dict[str, tuple[Estimate, Estimate]]:
    """Token counts for each run size, with the judge's share, at zero price."""
    probe = Model("watch-candidate", "openrouter", "watch/candidate", 0.0, 0.0)
    tasks, langs = list(BUILDERS), list(LANGUAGES)
    return {name: (estimate_model(cfg, probe, tasks, langs, limit, None, **roots), estimate_judge(cfg, 1, langs, limit))
            for name, limit in RUN_SIZES.items()}


def hours(est: Estimate, workers: int = WORKERS) -> float:
    return (est.items * SECONDS_PER_CALL + est.output_tokens / OUTPUT_TOKENS_PER_SECOND) / workers / 3600


def run_costs(input_per_million: float, output_per_million: float, counted: dict) -> list[RunCost]:
    priced = Model("watch-candidate", "openrouter", "watch/candidate", input_per_million, output_per_million)
    return [RunCost(name, est.items, price(priced, est.input_tokens, est.output_tokens), judge.cost, hours(est))
            for name, (est, judge) in counted.items()]
