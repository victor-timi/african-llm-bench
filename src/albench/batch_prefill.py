"""Fills the response cache through batches before a run, so the run itself reads every batched answer from disk."""
from albench.batch import BatchApi, BatchError
from albench.cache import ResponseCache, item_key
from albench.client import chat_payload, parse_completion
from albench.config import BenchConfig, Model
from albench.judge import judge_item
from albench.estimate import BATCH_PRICE
from albench.runner import RunOptions, planned_items
from albench.spend import Budget, BudgetReached, hold_cost, unlimited
from albench.tasks.base import Item

CHUNK = 1000
# Questions per batch when running under a spending cap: small enough that OpenRouter's hold on one stays well under it.
PIECE = 500


def _uncached(cfg: BenchConfig, model: Model, items: list[Item], cache: ResponseCache) -> list[Item]:
    return [i for i in items if cache.get(model.name, i.task, i.lang, i.item_id, item_key(cfg, model, i)) is None]


Sent = tuple[Model, list[Item], str, float]


def send(api: BatchApi, cfg: BenchConfig, model: Model, items: list[Item], log, budget: Budget | None = None,
         cache: ResponseCache | None = None) -> list[Sent]:
    """Submits one model's items in chunks. Each chunk is checked against the spending cap at the hold OpenRouter
    places on it (full output limit per request); BudgetReached stops before the chunk is sent."""
    budget = budget or unlimited()
    sent = []
    for start in range(0, len(items), CHUNK):
        chunk = items[start:start + CHUNK]
        cost = hold_cost(cfg, model, chunk, BATCH_PRICE)
        budget.check(f"{model.name} batch", cost)
        requests = [{"custom_id": str(n), "body": chat_payload(model, i.messages, cfg.max_tokens_for(i.task), cfg.temperature)}
                    for n, i in enumerate(chunk)]
        batch_id = api.submit(model.slug, requests)
        budget.reserve(cost)
        log(f"{model.name}: batch {batch_id} sent with {len(chunk)} requests, ${cost:.2f} held at most")
        sent.append((model, chunk, batch_id, cost))
    return sent


def collect(api: BatchApi, cfg: BenchConfig, sent: list[Sent], cache: ResponseCache, log, budget: Budget | None = None) -> int:
    """Waits for each batch, caches every answer that came back, and returns how many came back.
    A finished batch is billed, so its reservation is released and the real spend takes over."""
    budget = budget or unlimited()
    saved = 0
    for model, chunk, batch_id, cost in sent:
        try:
            batch = api.wait(batch_id, log)
            rows = api.results(batch_id) if batch.get("status") == "completed" else None
        except BatchError as err:
            budget.release(cost)
            log(f"{model.name}: {err}; the run will ask the rest one by one")
            continue
        budget.release(cost)
        if rows is None:
            log(f"{model.name}: batch {batch_id} ended {batch.get('status')}; the run will ask the rest one by one")
            continue
        got = 0
        for row in rows:
            response = row.get("response") or {}
            if response.get("status_code") != 200:
                continue
            item = chunk[int(row["custom_id"])]
            cache.put(model.name, item.task, item.lang, item.item_id, item_key(cfg, model, item), parse_completion(response["body"]))
            got += 1
        log(f"{model.name}: {got} of {len(chunk)} answers cached from batch {batch_id}")
        saved += got
    return saved


def fetch(api: BatchApi, cfg: BenchConfig, model: Model, items: list[Item], cache: ResponseCache, log,
          budget: Budget | None = None) -> int:
    """Sends and collects one piece at a time, so only one hold is ever open. Stops at the cap without losing pieces
    already sent; whatever is left is asked one by one by the run, still under the cap."""
    saved = 0
    for start in range(0, len(items), PIECE):
        try:
            sent = send(api, cfg, model, items[start:start + PIECE], log, budget, cache)
        except BudgetReached as err:
            log(f"spending cap: {err}; {len(items) - start} of {model.name}'s questions not batched")
            break
        saved += collect(api, cfg, sent, cache, log, budget)
    return saved


def _judge_items(cfg: BenchConfig, models: list[Model], opts: RunOptions) -> list[Item]:
    """Judge requests for every writing answer already in the cache."""
    out = []
    for model in models:
        for task, lang, items in planned_items(cfg, opts):
            if task != "writing":
                continue
            for i in items:
                answer = opts.cache.get(model.name, task, lang, i.item_id, item_key(cfg, model, i))
                if answer is not None:
                    out.append(judge_item(model.name, lang, i.item_id, i.meta["question_en"], answer.text))
    return out


def prefill(cfg: BenchConfig, models: list[Model], opts: RunOptions, api: BatchApi) -> None:
    """One batch-capable model at a time: send, wait and collect, so OpenRouter's hold on one model is released before
    the next is sent. Then the judge is batched over the cached writing answers."""
    for model in models:
        if not model.batch:
            continue
        pending = [i for _, _, items in planned_items(cfg, opts) for i in _uncached(cfg, model, items, opts.cache)]
        if not pending:
            continue
        try:
            fetch(api, cfg, model, pending, opts.cache, opts.log, opts.budget)
        except BatchError as err:
            opts.log(f"{model.name}: {err}; the run will ask one by one")
    if opts.judge and "writing" in opts.tasks and cfg.judge.batch:
        pending = _uncached(cfg, cfg.judge, _judge_items(cfg, models, opts), opts.cache)
        if pending:
            try:
                fetch(api, cfg, cfg.judge, pending, opts.cache, opts.log, opts.budget)
            except BatchError as err:
                opts.log(f"judge: {err}; the run will ask one by one")
