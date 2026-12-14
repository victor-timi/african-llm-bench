"""The task groups the site reports, and how each raw score becomes a 0 to 100 score above chance."""
from dataclasses import dataclass

NEWS_TOPICS = {"yo": 5, "ig": 6, "ha": 7, "pcm": 5, "sw": 7}


@dataclass(frozen=True)
class Part:
    task: str
    metrics: tuple[str, ...]
    scale: float
    baseline: float | dict[str, float] = 0.0
    binomial: bool = True

    def chance(self, lang: str) -> float:
        return self.baseline.get(lang, 0.0) if isinstance(self.baseline, dict) else self.baseline


@dataclass(frozen=True)
class Group:
    key: str
    parts: tuple[Part, ...]


GROUPS = (
    Group("knowledge", (Part("afrimmlu", ("accuracy",), 1, 0.25), Part("belebele", ("accuracy",), 1, 0.25))),
    Group("reasoning", (Part("afrixnli", ("accuracy",), 1, 1 / 3), Part("afrimgsm", ("accuracy",), 1))),
    Group("understanding", (
        Part("masakhanews", ("accuracy",), 1, {k: 1 / v for k, v in NEWS_TOPICS.items()}),
        Part("afrisenti", ("accuracy",), 1, 1 / 3),
        Part("masakhaner", ("f1",), 1),
    )),
    Group("translation", (Part("flores", ("chrf++_en-xx", "chrf++_xx-en"), 100, binomial=False),)),
    Group("writing", (Part("judge", ("fluency", "correctness", "naturalness"), 1, 1.0, binomial=False),)),
)
JUDGE_SCALE = (1.0, 5.0)


def normalise(part: Part, lang: str, raw: float) -> float:
    """Map a raw score to 0 to 100, where 0 is chance (or the judge's lowest mark) and 100 is perfect."""
    if part.task == "judge":
        low, high = JUDGE_SCALE
        return max(0.0, 100 * (raw - low) / (high - low))
    value = raw / part.scale
    chance = part.chance(lang)
    return max(0.0, 100 * (value - chance) / (1 - chance))


def normalised_se(part: Part, lang: str, raw: float, n: int) -> float | None:
    """Standard error of the normalised score for a proportion over n items; None where it is not a proportion."""
    if not part.binomial or n <= 0:
        return None
    p = min(max(raw / part.scale, 0.0), 1.0)
    return 100 * (p * (1 - p) / n) ** 0.5 / (1 - part.chance(lang))
