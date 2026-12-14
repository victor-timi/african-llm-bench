"""Layer 1: AfriMMLU, AfriXNLI, AfriMGSM and Belebele as chat prompts."""
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.datasets.readers import belebele_rows, irokobench_rows, parse_choices
from albench.tasks.base import LETTERS, Item, multiple_choice_prompt

def afrimmlu_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, row in enumerate(irokobench_rows("afrimmlu", lang, root)):
        subject = row["subject"].replace("_", " ")
        header = f"The following is a multiple choice question about {subject}.\n\n{row['question']}"
        prompt = multiple_choice_prompt(header, parse_choices(row["choices"]))
        items.append(Item("afrimmlu", lang, f"{i:04d}", prompt, row["answer"].strip().upper()))
    return items


def afrixnli_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, row in enumerate(irokobench_rows("afrixnli", lang, root)):
        header = (
            "Read the premise and the hypothesis, then say how they relate.\n\n"
            f"Premise: {row['premise']}\nHypothesis: {row['hypothesis']}"
        )
        options = ["The premise entails the hypothesis", "Neither entails nor contradicts", "The premise contradicts the hypothesis"]
        prompt = multiple_choice_prompt(header, options)
        items.append(Item("afrixnli", lang, f"{i:04d}", prompt, LETTERS[int(row["label"])]))
    return items


def belebele_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, row in enumerate(belebele_rows(lang, root)):
        header = f"Read the passage and answer the question.\n\nPassage: {row['flores_passage']}\n\nQuestion: {row['question']}"
        options = [row[f"mc_answer{n}"] for n in range(1, 5)]
        prompt = multiple_choice_prompt(header, options)
        items.append(Item("belebele", lang, f"{i:04d}", prompt, LETTERS[int(row["correct_answer_num"]) - 1]))
    return items


def afrimgsm_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, row in enumerate(irokobench_rows("afrimgsm", lang, root)):
        prompt = (
            f"Solve this problem step by step.\n\n{row['question'].strip()}\n\n"
            "Give your final answer as a number on the last line, written as 'Answer: <number>'."
        )
        items.append(Item("afrimgsm", lang, f"{i:04d}", prompt, row["answer_number"].strip()))
    return items
