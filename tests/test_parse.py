import pytest

from albench.scoring.parse import parse_choice, parse_number


@pytest.mark.parametrize("text, expected", [
    ("B", "B"),
    ("B.", "B"),
    ("(C)", "C"),
    ("**D**", "D"),
    ("Answer: A", "A"),
    ("The answer is C because the passage says so.", "C"),
    ("<think>A seems wrong, maybe D</think>\nAnswer: B", "B"),
    ("Option D is correct.", "D"),
    ("Idahun: C", "C"),
    ("Jibu: A", "A"),
])
def test_parse_choice_reads_common_answer_styles(text, expected):
    assert parse_choice(text) == expected


@pytest.mark.parametrize("text", ["", "I am not sure.", "A lot of options here could work.", "The answer is a bit unclear.", "E"])
def test_parse_choice_returns_none_without_a_clear_letter(text):
    assert parse_choice(text) is None


def test_parse_choice_respects_allowed_letters():
    assert parse_choice("D", letters="ABC") is None
    assert parse_choice("Answer: C", letters="ABC") == "C"


@pytest.mark.parametrize("text, expected", [
    ("16 - 3 - 4 = 9 eggs, 9 * 2 = 18.\nAnswer: 18", 18.0),
    ("Answer: $1,250", 1250.0),
    ("The answer is 3.5", 3.5),
    ("So she has 7 left, then 12.", 12.0),
    ("Answer: -4", -4.0),
    ("<think>maybe 100</think> Answer: 42", 42.0),
])
def test_parse_number_takes_the_final_answer(text, expected):
    assert parse_number(text) == expected


def test_parse_number_returns_none_without_digits():
    assert parse_number("I cannot solve this.") is None


@pytest.mark.parametrize("text, expected", [
    ("Option A talks about trade and option B about farming. B is closer, but the passage says C.\nAnswer: C", "C"),
    ("A is wrong because of the date. D is tempting.\n\nAnswer: B", "B"),
    ("Answer: A\n\nWait, re-reading the passage, the answer is D.", "D"),
    ("**Answer: B**\n\nOption A is wrong and option C is unrelated.", "B"),
    ("Let me check each option.\nA. no\nB. no\nC. yes\n\nC", "C"),
    ("Option A fails, option C fits best.", "C"),
    ("Idahun ni A? Rárá. Idahun: C", "C"),
    ("Answer: Option D", "D"),
])
def test_parse_choice_takes_the_last_explicit_answer_after_reasoning(text, expected):
    assert parse_choice(text) == expected


def test_parse_choice_prefers_an_answer_statement_over_a_later_option_mention():
    assert parse_choice("The answer is B. Option D is a common mistake.") == "B"


def test_parse_choice_with_more_letters_for_topic_labels():
    assert parse_choice("Answer: F", letters="ABCDEFG") == "F"
    assert parse_choice("Answer: F", letters="ABCDE") is None
