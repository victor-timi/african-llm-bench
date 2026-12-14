from albench.tokentax.shape import lone_mark, shape


def test_lone_mark_is_only_combining_marks():
    assert lone_mark("́") and lone_mark(" ̀")
    assert not lone_mark("é") and not lone_mark("é") and not lone_mark(" ")


def test_tokens_per_word_and_characters_per_token():
    s = shape(["ab cd", "ef"], [6, 3])
    assert s["tokens_per_word"] == 3.0
    assert s["chars_per_token"] == round(7 / 9, 3)


def test_lone_mark_share_counts_split_off_tone_marks():
    pieces = [["O", "́", "n"], ["a", "̀"]]
    assert shape(["Ón", "à"], [3, 2], pieces)["lone_marks"] == 0.4
    assert shape(["Ón", "à"], [3, 2])["lone_marks"] is None


def test_words_in_window_shrinks_with_more_tokens_per_word():
    english = shape(["one two three four"], [4], window=1000)["words_in_window"]
    taxed = shape(["one two three four"], [10], window=1000)["words_in_window"]
    assert english == 1000 and taxed == 400


def test_empty_counts_give_no_measure():
    assert shape([], [])["chars_per_token"] is None and shape([], [])["words_in_window"] is None
