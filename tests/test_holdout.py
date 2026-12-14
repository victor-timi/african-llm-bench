from albench.holdout import is_held_out, split_records, tag_split, untag_split


def _records(n: int) -> list[dict]:
    return [{"item_id": f"q{i}"} for i in range(n)]


def test_about_one_in_five_items_is_held_out():
    share = sum(is_held_out("afrimmlu", f"q{i}", "key") for i in range(2000)) / 2000
    assert 0.17 < share < 0.23


def test_the_split_depends_on_the_key():
    ids = [f"q{i}" for i in range(200)]
    assert [is_held_out("afrimmlu", i, "a") for i in ids] != [is_held_out("afrimmlu", i, "b") for i in ids]


def test_split_is_stable_and_covers_every_item_once():
    records = _records(100)
    first, again = split_records("belebele", records, "key"), split_records("belebele", records, "key")
    assert first == again
    assert len(first["public"]) + len(first["heldout"]) == 100
    assert not {r["item_id"] for r in first["public"]} & {r["item_id"] for r in first["heldout"]}


def test_no_key_means_no_split():
    assert split_records("belebele", _records(10), "") == {}


def test_tagged_rows_round_trip_and_stay_out_of_other_splits():
    rows = [{"task": "afrimmlu", "value": 0.5}]
    tagged = tag_split(rows, "heldout") + tag_split(rows, "public")
    assert untag_split(tagged, "heldout") == rows
    assert untag_split(rows, "heldout") == []
