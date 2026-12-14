import json

import pytest

from albench.scoring import task_scores
from albench.scoring.ner import bio_entities, entity_counter, entity_f1, parse_entities
from albench.tasks.ner import masakhaner_items


def test_bio_spans_join_tokens_and_split_on_new_b_tags():
    tokens = ["Tinubu", "visit", "Lagos", "State", "Ade", "Bola", "on", "Monday"]
    tags = ["B-PER", "O", "B-LOC", "I-LOC", "B-PER", "B-PER", "O", "B-DATE"]
    assert bio_entities(tokens, tags) == [("PER", "Tinubu"), ("LOC", "Lagos State"), ("PER", "Ade"),
                                          ("PER", "Bola"), ("DATE", "Monday")]


def test_stray_i_tag_starts_its_own_span():
    assert bio_entities(["in", "Abuja"], ["O", "I-LOC"]) == [("LOC", "Abuja")]
    assert bio_entities(["Ade", "Lagos"], ["B-PER", "I-LOC"]) == [("PER", "Ade"), ("LOC", "Lagos")]


def test_parse_entities_reads_json_inside_prose_and_think_blocks():
    text = '<think>{"PER": ["wrong"]}</think>Here you go:\n```json\n{"PER": ["Tinubu"], "LOC": ["Lagos State"]}\n```'
    assert parse_entities(text) == [("PER", "Tinubu"), ("LOC", "Lagos State")]


@pytest.mark.parametrize("text", ["", "No entities here.", '{"PER": "Tinubu"}', "{not json}", "[1, 2]"])
def test_parse_entities_rejects_replies_that_are_not_the_json_shape(text):
    assert parse_entities(text) is None


def test_entity_f1_is_micro_over_items_and_ignores_case_and_spacing():
    pairs = [
        (entity_counter([("PER", "tinubu"), ("LOC", "Lagos")]), entity_counter([("PER", "Tinubu"), ("LOC", "Lagos  State")])),
        (entity_counter([]), entity_counter([("DATE", "Monday")])),
    ]
    scores = entity_f1(pairs)
    assert scores["precision"] == 0.5
    assert scores["recall"] == pytest.approx(1 / 3)
    assert scores["f1"] == pytest.approx(0.4)


def test_split_and_combined_accents_match_and_gold_spacing_before_commas_is_ignored():
    gold = entity_counter([("PER", "Fa\u0301s\u0323o\u0323la\u0301"), ("DATE", "lo\u0301ni\u0300i\u0301 , Fra\u0301i\u0300de")])
    reply = entity_counter([("PER", "F\u00e1\u1e63\u1ecdl\u00e1"), ("DATE", "l\u00f3n\u00ec\u00ed, Fr\u00e1\u00ecde")])
    assert entity_f1([(reply, gold)])["f1"] == 1.0


def test_entity_f1_without_entities_is_zero():
    assert entity_f1([]) == {"precision": 0.0, "recall": 0.0, "f1": 0.0}


def test_reader_and_builder_use_the_conll_fixture(data_root):
    items = masakhaner_items("yo", data_root)
    assert [i.item_id for i in items] == ["0000", "0001"]
    assert "Sentence: Tinubu visit Lagos State on Monday" in items[0].prompt
    assert json.loads(items[0].reference) == [["PER", "Tinubu"], ["LOC", "Lagos State"], ["DATE", "Monday"]]
    assert json.loads(items[1].reference) == []


def test_score_ner_counts_unparsed_replies_as_finding_nothing(data_root):
    items = masakhaner_items("yo", data_root)
    records = [
        {"output": '{"PER": ["Tinubu"], "ORG": [], "LOC": ["Lagos State"], "DATE": ["Monday"]}', "reference": items[0].reference},
        {"output": "I cannot tell.", "reference": items[1].reference},
    ]
    rows = {r["metric"]: r["value"] for r in task_scores.score_ner("m", "yo", records)}
    assert rows["f1"] == 1.0 and rows["unparsed_rate"] == 0.5
