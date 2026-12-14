"""MasakhaNER 2.0: the model lists the named entities in one sentence as strict JSON."""
import json
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.datasets.readers import conll_sentences
from albench.scoring.ner import bio_entities
from albench.tasks.base import Item

NER_INSTRUCTION = (
    "List the named entities in this sentence: people (PER), organisations (ORG), places (LOC) and dates (DATE). "
    "Copy each entity exactly as written in the sentence. Reply with JSON only, in this shape:\n"
    '{"PER": [], "ORG": [], "LOC": [], "DATE": []}'
)


def masakhaner_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, (tokens, tags) in enumerate(conll_sentences(lang, root)):
        prompt = f"{NER_INSTRUCTION}\n\nSentence: {' '.join(tokens)}"
        reference = json.dumps(bio_entities(tokens, tags), ensure_ascii=False)
        items.append(Item("masakhaner", lang, f"{i:04d}", prompt, reference))
    return items
