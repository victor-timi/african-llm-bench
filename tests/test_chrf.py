import pytest

from albench.scoring.chrf import corpus_chrf_pp, sentence_chrf_pp


def test_identical_text_scores_100():
    assert corpus_chrf_pp(["Ẹ káàárọ̀ o."], ["Ẹ káàárọ̀ o."]) == pytest.approx(100.0)


def test_unrelated_text_scores_low_and_partial_scores_between():
    reference = "Mungu aliupenda ulimwengu."
    unrelated = sentence_chrf_pp("xyz qqq", reference)
    partial = sentence_chrf_pp("Mungu aliupenda dunia.", reference)
    assert unrelated < 10 < partial < 100


def test_missing_diacritics_lower_the_score():
    assert sentence_chrf_pp("E kaaro o.", "Ẹ káàárọ̀ o.") < sentence_chrf_pp("Ẹ káàárọ̀ o.", "Ẹ káàárọ̀ o.")


def test_empty_corpus_scores_zero_and_length_mismatch_fails():
    assert corpus_chrf_pp([], []) == 0.0
    with pytest.raises(ValueError):
        corpus_chrf_pp(["a"], [])
