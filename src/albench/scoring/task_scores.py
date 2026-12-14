"""Aggregate item results into one score row per model, task, language and metric."""
import json

from albench.judge import CRITERIA
from albench.scoring.chrf import corpus_chrf_pp
from albench.scoring.metrics import choice_correct, mean, number_correct
from albench.scoring.ner import entity_counter, entity_f1, parse_entities

CHOICE_LETTERS = {"afrimmlu": "ABCD", "belebele": "ABCD", "afrixnli": "ABC"}


def row(model: str, task: str, lang: str, metric: str, value: float, n: int, digits: int = 4) -> dict:
    return {"model": model, "task": task, "lang": lang, "metric": metric, "value": round(value, digits), "n": n}


def _outcome(record: dict, hit: bool) -> str:
    if record.get("no_answer"):
        return "no_answer"
    return "correct" if hit else "wrong"


def score_knowledge(model: str, task: str, lang: str, records: list[dict]) -> list[dict]:
    """Accuracy over every item; an item with no answer counts as not correct and is marked apart from wrong."""
    for r in records:
        if task == "afrimgsm":
            hit = number_correct(r["output"], r["reference"])
        else:
            letters = (r.get("meta") or {}).get("letters") or CHOICE_LETTERS[task]
            hit = choice_correct(r["output"], r["reference"], letters)
        r["outcome"] = _outcome(r, hit)
    hits = [float(r["outcome"] == "correct") for r in records]
    return [row(model, task, lang, "accuracy", mean(hits), len(hits))]


def score_ner(model: str, lang: str, records: list[dict]) -> list[dict]:
    """Entity-level micro F1; a reply that is not the requested JSON counts as no entities found."""
    pairs = []
    for r in records:
        predicted = parse_entities(r["output"])
        r["parsed"] = predicted is not None
        gold = entity_counter([tuple(e) for e in json.loads(r["reference"])])
        pairs.append((entity_counter(predicted or []), gold))
    scores = entity_f1(pairs)
    n = len(records)
    rows = [row(model, "masakhaner", lang, metric, value, n) for metric, value in scores.items()]
    rows.append(row(model, "masakhaner", lang, "unparsed_rate", mean([float(not r["parsed"]) for r in records]), n))
    return rows


def score_translation(model: str, lang: str, records: list[dict]) -> list[dict]:
    rows = []
    for direction in ("en-xx", "xx-en"):
        subset = [r for r in records if r["meta"].get("direction") == direction]
        if subset:
            value = corpus_chrf_pp([r["output"] for r in subset], [r["reference"] for r in subset])
            rows.append(row(model, "flores", lang, f"chrf++_{direction}", value, len(subset)))
    return rows


def score_writing(model: str, lang: str, records: list[dict]) -> list[dict]:
    n = len(records)
    checks = [r["checks"] for r in records]
    cited = [c for c in checks if "invalid_citations" in c]
    rows = [row(model, "writing", lang, "native_prompt_share", mean([float(r["meta"]["prompt_lang"] != "en") for r in records]), n)]
    if cited:
        rows += [
            row(model, "writing", lang, "invalid_citation_rate", mean([float(bool(c["invalid_citations"])) for c in cited]), len(cited)),
            row(model, "writing", lang, "quote_review_rate", mean([float(c["quote_needs_review"]) for c in cited]), len(cited)),
        ]
    if checks and "lang_match" in checks[0]:
        rows.append(row(model, "writing", lang, "lang_match", mean([float(c["lang_match"]) for c in checks]), n))
    if lang == "yo":
        rows.append(row(model, "writing", lang, "tone_ratio", mean([c["tone_ratio"] for c in checks]), n))
    return rows


def score_judge(model: str, lang: str, judgements: list[dict | None]) -> list[dict]:
    valid = [j for j in judgements if j]
    rows = [row(model, "judge", lang, c, mean([j[c] for j in valid]), len(valid)) for c in CRITERIA]
    rows.append(row(model, "judge", lang, "unparsed", float(len(judgements) - len(valid)), len(judgements)))
    return rows
