import pytest

from albench.datasets.readers import DatasetMissing
from albench.scoring import task_scores
from albench.tasks.classification import NEWS_TEXT_CHARS, _opening, afrisenti_items, masakhanews_items
from conftest import write_masakhane


def test_news_items_use_the_language_labels_as_options(data_root):
    items = masakhanews_items("yo", data_root)
    assert [i.reference for i in items] == ["D", "B"]
    assert "A. business\nB. health\nC. politics\nD. sports" in items[0].prompt
    assert 'Article: Di team play well, "na win".' in items[0].prompt
    assert items[0].meta["letters"] == "ABCD"


def test_news_text_is_cut_to_its_opening_on_a_word_boundary():
    text = "word " * 1000
    opening = _opening(text)
    assert len(opening) <= NEWS_TEXT_CHARS + 4 and opening.endswith("word ...")
    assert _opening("short text") == "short text"


def test_sentiment_items_map_labels_to_three_letters(data_root):
    items = afrisenti_items("yo", data_root)
    assert [i.reference for i in items] == ["A", "C"]
    assert "A. positive\nB. neutral\nC. negative" in items[0].prompt


def test_pidgin_is_read_from_its_own_folder(tmp_path):
    write_masakhane(tmp_path, "pcm")
    assert len(masakhanews_items("pcm", tmp_path)) == 2
    assert len(afrisenti_items("pcm", tmp_path)) == 2


def test_missing_files_raise_dataset_missing(tmp_path):
    with pytest.raises(DatasetMissing):
        masakhanews_items("yo", tmp_path)
    with pytest.raises(DatasetMissing):
        afrisenti_items("yo", tmp_path)


def test_scoring_uses_each_item_letters_and_marks_no_answers(data_root):
    items = masakhanews_items("yo", data_root)
    records = [
        {"output": "Answer: D", "reference": "D", "meta": items[0].meta, "no_answer": False},
        {"output": "Answer: E", "reference": "B", "meta": items[1].meta, "no_answer": False},
        {"output": "", "reference": "B", "meta": items[1].meta, "no_answer": True},
    ]
    [row] = task_scores.score_knowledge("m", "masakhanews", "yo", records)
    assert row["value"] == pytest.approx(1 / 3, abs=1e-4)
    assert [r["outcome"] for r in records] == ["correct", "wrong", "no_answer"]


def test_download_list_covers_every_language_including_pidgin(tmp_path):
    from albench.datasets.download import masakhane_files
    files = masakhane_files(tmp_path)
    assert len(files) == 5 * 4
    assert any(f.dest == tmp_path / "masakhaner" / "pcm" / "test.txt" for f in files)
    assert all(not f.gated for f in files)
