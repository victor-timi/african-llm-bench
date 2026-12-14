from albench.judge import judge_prompt, parse_judgement


def test_prompt_names_language_and_includes_answer():
    prompt = judge_prompt("How are you?", "Mo wà dáadáa.", "Yorùbá")
    assert "Yorùbá" in prompt and "Mo wà dáadáa." in prompt and "How are you?" in prompt


def test_parses_json_even_with_surrounding_text():
    reply = 'Here you go:\n```json\n{"fluency": 4, "correctness": 5, "naturalness": 3, "comment": "ok"}\n```'
    assert parse_judgement(reply) == {"fluency": 4.0, "correctness": 5.0, "naturalness": 3.0, "comment": "ok"}


def test_rejects_out_of_range_missing_or_broken_scores():
    assert parse_judgement('{"fluency": 6, "correctness": 5, "naturalness": 3}') is None
    assert parse_judgement('{"fluency": 4, "correctness": 5}') is None
    assert parse_judgement("no json here") is None
    assert parse_judgement("{not json}") is None
