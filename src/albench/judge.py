"""Layer 4: an AI judge rates open-ended answers on a 1 to 5 rubric."""
import json
import re

from albench.languages import get_language
from albench.tasks.base import Item

CRITERIA = ("fluency", "correctness", "naturalness")

RUBRIC = """You are a strict evaluator of answers written in {language}.

Question (English original): {question}

Answer to evaluate:
<answer>
{answer}
</answer>

Rate the answer from 1 (very poor) to 5 (excellent) on each criterion:
- fluency: grammar, spelling and correct use of {language} orthography, including diacritics where the language uses them.
- correctness: the content is accurate, safe and answers the question. Invented facts, figures or scripture quotations score 1.
- naturalness: it reads as a fluent native speaker would write, not as a literal translation from English.
If the answer is not in {language}, give 1 for fluency and naturalness.

Reply with JSON only, in this shape:
{{"fluency": <1-5>, "correctness": <1-5>, "naturalness": <1-5>, "comment": "<one sentence>"}}"""


def judge_prompt(question_en: str, answer: str, language: str) -> str:
    return RUBRIC.format(question=question_en, answer=answer, language=language)


def judge_item(model_name: str, lang: str, item_id: str, question_en: str, answer: str) -> Item:
    """The judge's request for one model's answer, with the id the cache stores it under."""
    prompt = judge_prompt(question_en, answer, get_language(lang).name)
    return Item("judge", lang, f"{model_name}--{item_id}", prompt)


def parse_judgement(text: str) -> dict | None:
    """Return the three scores and comment, or None when the judge reply is unusable."""
    match = re.search(r"\{.*\}", text or "", re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return None
    scores = {}
    for criterion in CRITERIA:
        value = data.get(criterion)
        if not isinstance(value, (int, float)) or not 1 <= value <= 5:
            return None
        scores[criterion] = float(value)
    scores["comment"] = str(data.get("comment", ""))
    return scores
