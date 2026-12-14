from collections import Counter

from albench.tasks.base import Item
from albench.tasks.registry import build_items, sample

SUBJECTS = ["algebra", "biology", "history", "law"]


def _ordered_items(n_per_subject: int = 25) -> list[Item]:
    """Items grouped by subject, the way AfriMMLU is ordered."""
    items = []
    for s, subject in enumerate(SUBJECTS):
        for i in range(n_per_subject):
            items.append(Item("afrimmlu", "yo", f"{s * n_per_subject + i:04d}", "q", "A", {"subject": subject}))
    return items


def test_same_ids_on_every_call():
    items = _ordered_items()
    first = [i.item_id for i in sample(items, 12, "afrimmlu", 7)]
    assert first == [i.item_id for i in sample(items, 12, "afrimmlu", 7)]
    assert len(set(first)) == 12 and first == sorted(first)


def test_sample_is_spread_across_subjects_not_the_first_block():
    picked = sample(_ordered_items(), 20, "afrimmlu", 20261212)
    counts = Counter(i.meta["subject"] for i in picked)
    assert set(counts) == set(SUBJECTS)
    assert max(counts.values()) <= 10


def test_parallel_languages_get_the_same_ids():
    yo = [i.item_id for i in sample(_ordered_items(), 10, "afrimmlu", 3)]
    sw_items = [Item("afrimmlu", "sw", i.item_id, "q", "A") for i in _ordered_items()]
    assert yo == [i.item_id for i in sample(sw_items, 10, "afrimmlu", 3)]


def test_other_seed_draws_other_items():
    items = _ordered_items()
    assert sample(items, 10, "afrimmlu", 1) != sample(items, 10, "afrimmlu", 2)


def test_no_limit_or_large_limit_keeps_everything():
    items = _ordered_items(2)
    assert sample(items, None, "afrimmlu", 1) == items
    assert sample(items, 50, "afrimmlu", 1) == items


def test_build_items_applies_the_seeded_sample(data_root):
    assert [i.item_id for i in build_items("afrimmlu", "yo", 1, data_root=data_root, seed=5)] == \
        [i.item_id for i in build_items("afrimmlu", "yo", 1, data_root=data_root, seed=5)]
