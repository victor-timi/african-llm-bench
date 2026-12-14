"""A hard cap on what a run may spend. The real OpenRouter total is read before each step (it includes money OpenRouter
holds for batches still running), and a batch about to be sent is counted at the hold OpenRouter places on it: every
request priced at its full output limit."""
import json
import urllib.request
from collections.abc import Callable

from albench.cache import ResponseCache
from albench.config import BenchConfig, Endpoint, Model
from albench.env import secret
from albench.scoring.usage import price
from albench.tasks.base import Item

# Extra room on a reservation, because a full run's answers can run longer than the sample they were measured on.
MARGIN = 1.5
# Tokens per answer assumed for a model with no answers yet, set high on purpose.
UNMEASURED_INPUT, UNMEASURED_OUTPUT = 400, 2000


def hold_cost(cfg: BenchConfig, model: Model, items: list[Item], discount: float = 1.0) -> float:
    """What OpenRouter holds before running these requests: the prompt plus the whole output limit of each one."""
    total = 0.0
    for i in items:
        chars = sum(len(str(m.get("content", ""))) for m in i.messages)
        prompt = chars / cfg.chars_per_token.get(i.lang, 3.0)
        total += price(model, int(prompt) + 1, cfg.max_tokens_for(i.task))
    return total * discount


class BudgetReached(Exception):
    """The next step would take total spend past the cap, or the spend could not be read. Stops the run."""


def openrouter_usage(endpoint: Endpoint) -> Callable[[], float]:
    """Reads the account's total spend in USD from OpenRouter's credits endpoint."""
    def read() -> float:
        request = urllib.request.Request(f"{endpoint.base_url.rstrip('/')}/credits",
                                         headers={"Authorization": f"Bearer {secret(endpoint.api_key_env)}"})
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return float(json.loads(response.read())["data"]["total_usage"])
        except (OSError, KeyError, ValueError) as err:
            raise BudgetReached(f"cannot read OpenRouter spend, stopping to stay safe: {err}") from err
    return read


def cost_per_answer(model: Model, cache: ResponseCache, discount: float = 1.0) -> float:
    """What one answer from this model really cost, from its saved answers, with a margin."""
    files = list((cache.root / model.name).rglob("*.json")) if (cache.root / model.name).exists() else []
    costs = []
    for f in files:
        d = json.loads(f.read_text(encoding="utf-8"))
        if "input_tokens" in d:
            costs.append(price(model, int(d["input_tokens"]), int(d["output_tokens"])))
    each = sum(costs) / len(costs) if costs else price(model, UNMEASURED_INPUT, UNMEASURED_OUTPUT)
    return each * discount * MARGIN


class Budget:
    def __init__(self, cap_usd: float, usage: Callable[[], float], log: Callable[[str], None] = print):
        self.cap = cap_usd
        self.usage = usage
        self.log = log
        self.reserved = 0.0

    def check(self, label: str, cost: float = 0.0) -> None:
        """Raises BudgetReached when spend so far, batches still out, and this step would pass the cap."""
        used = self.usage()
        if used + self.reserved + cost > self.cap:
            raise BudgetReached(f"{label}: ${used:.2f} spent, ${self.reserved:.2f} in batches still out and "
                                f"${cost:.2f} for this step would pass the ${self.cap:.2f} cap")

    def reserve(self, cost: float) -> None:
        self.reserved += cost

    def release(self, cost: float) -> None:
        self.reserved = max(0.0, self.reserved - cost)


def unlimited() -> Budget:
    """For mock and local runs, which cost nothing."""
    return Budget(float("inf"), lambda: 0.0, log=lambda _: None)

