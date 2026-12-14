"""Maps task names to their builders and languages, and draws the seeded item sample."""
import random
from collections.abc import Callable
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.languages import LANGUAGES
from albench.tasks.base import Item
from albench.tasks.classification import afrisenti_items, masakhanews_items
from albench.tasks.knowledge import afrimgsm_items, afrimmlu_items, afrixnli_items, belebele_items
from albench.tasks.ner import masakhaner_items
from albench.tasks.translation import flores_items
from albench.tasks.writing import WRITING_DIR, writing_items

BUILDERS: dict[str, Callable[..., list[Item]]] = {
    "afrimmlu": afrimmlu_items,
    "afrixnli": afrixnli_items,
    "afrimgsm": afrimgsm_items,
    "belebele": belebele_items,
    "masakhanews": masakhanews_items,
    "afrisenti": afrisenti_items,
    "masakhaner": masakhaner_items,
    "flores": flores_items,
    "writing": writing_items,
}

# Tasks whose datasets include Nigerian Pidgin; the others have no pcm split.
WITH_PIDGIN = {"masakhanews", "afrisenti", "masakhaner", "writing"}


def task_languages(task: str) -> list[str]:
    """Languages a task has data for."""
    if task in WITH_PIDGIN:
        return list(LANGUAGES)
    return [code for code in LANGUAGES if code != "pcm"]


def sample(items: list[Item], limit: int | None, task: str, seed: int) -> list[Item]:
    """A seeded random subset in dataset order.

    The random generator depends only on the seed and the task, so every model and
    every run draws the same items (the cache keeps working), and parallel datasets
    such as AfriMMLU get the same question ids in every language.
    """
    if not limit or limit >= len(items):
        return items
    rng = random.Random(f"{seed}:{task}")
    chosen = sorted(rng.sample(range(len(items)), limit))
    return [items[i] for i in chosen]


def build_items(
    task: str, lang: str, limit: int | None = None, data_root: Path = RAW_DIR, writing_root: Path = WRITING_DIR,
    seed: int = 0,
) -> list[Item]:
    if task not in BUILDERS:
        raise ValueError(f"Unknown task {task!r}; expected one of {sorted(BUILDERS)}")
    items = BUILDERS[task](lang, writing_root if task == "writing" else data_root)
    return sample(items, limit, task, seed)
