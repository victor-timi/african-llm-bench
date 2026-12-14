"""Made-up score rows for designing the site before a real run. The output is marked preview and never publishable."""
import random

from albench.config import BenchConfig
from albench.languages import LANGUAGES

PREVIEW_DATE = "2026-12-12"
PREVIEW_RUNS = ("2026-09-12", "2026-10-12", "2026-11-12", PREVIEW_DATE)
LATE_MODELS = 2
TASKS = {
    "afrimmlu": ("accuracy",), "belebele": ("accuracy",), "afrixnli": ("accuracy",), "afrimgsm": ("accuracy",),
    "masakhanews": ("accuracy",), "afrisenti": ("accuracy",), "masakhaner": ("f1",),
    "flores": ("chrf++_en-xx", "chrf++_xx-en"), "writing": ("lang_match", "tone_ratio"),
    "judge": ("fluency", "correctness", "naturalness"),
}
NO_PIDGIN = {"afrimmlu", "belebele", "afrixnli", "afrimgsm", "flores"}
LANG_EASE = {"sw": 0.12, "pcm": 0.08, "ha": 0.0, "yo": -0.06, "ig": -0.08}


def _value(rng: random.Random, task: str, metric: str, skill: float) -> float:
    if task == "flores":
        return round(18 + 40 * skill + rng.uniform(-4, 4), 2)
    if task == "judge":
        return round(1 + 4 * min(1.0, skill + rng.uniform(-0.08, 0.08)), 2)
    return round(min(0.98, max(0.05, skill + rng.uniform(-0.07, 0.07))), 4)


def preview_rows(cfg: BenchConfig, seed: int = 7, items: int = 100, step: int = len(PREVIEW_RUNS) - 1) -> list[dict]:
    """Deterministic rows in the scores.json shape. Earlier steps are weaker runs, and the last models join late."""
    rng = random.Random(seed)
    trend = random.Random(seed + 1)
    behind = len(PREVIEW_RUNS) - 1 - step
    rows = []
    for index, model in enumerate(cfg.models):
        base = rng.uniform(0.35, 0.8) - behind * trend.uniform(0.0, 0.05)
        if index >= len(cfg.models) - LATE_MODELS and behind >= 2:
            continue
        for lang in LANGUAGES:
            for task, metrics in TASKS.items():
                if lang == "pcm" and task in NO_PIDGIN:
                    continue
                skill = max(0.1, base + LANG_EASE[lang])
                for metric in metrics:
                    rows.append({"model": model.name, "task": task, "lang": lang, "metric": metric,
                                 "value": _value(rng, task, metric, skill), "n": items})
                cost = items * (600 * model.input_per_million + 250 * model.output_per_million) / 1e6
                rows += [
                    {"model": model.name, "task": task, "lang": lang, "metric": "cost_usd", "value": cost, "n": items},
                    {"model": model.name, "task": task, "lang": lang, "metric": "no_answer_rate",
                     "value": round(rng.uniform(0, 0.04), 4), "n": items},
                ]
    return rows
