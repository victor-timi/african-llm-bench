"""chrF++ (character n-grams plus word bigrams) through sacrebleu."""
from sacrebleu.metrics import CHRF

_CHRF_PP = CHRF(word_order=2)


def corpus_chrf_pp(hypotheses: list[str], references: list[str]) -> float:
    """Corpus-level chrF++ on a 0 to 100 scale."""
    if len(hypotheses) != len(references):
        raise ValueError("hypotheses and references differ in length")
    if not hypotheses:
        return 0.0
    return _CHRF_PP.corpus_score(hypotheses, [references]).score


def sentence_chrf_pp(hypothesis: str, reference: str) -> float:
    return _CHRF_PP.sentence_score(hypothesis, [reference]).score
