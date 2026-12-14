from albench.scoring.tone import tone_stats


def test_counts_words_with_tone_marks_including_combining_forms():
    stats = tone_stats("Ọjọ́ àìkú ni mo lọ sí ọjà")
    assert stats["words"] == 7
    assert stats["tone_marked_words"] == 4
    assert stats["tone_ratio"] == 4 / 7
    assert stats["underdots"] == 4


def test_unmarked_yoruba_scores_zero():
    assert tone_stats("Ojo aiku ni mo lo si oja")["tone_ratio"] == 0.0


def test_precomposed_and_decomposed_text_agree():
    composed = "àwọn ọmọ"
    decomposed = "àwọn ọmọ"
    assert tone_stats(composed) == tone_stats(decomposed)


def test_empty_text_is_safe():
    assert tone_stats("")["tone_ratio"] == 0.0
