"""MasakhaNEWS topic classification and AfriSenti sentiment as multiple choice prompts."""
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.datasets.readers import afrisenti_rows, news_rows
from albench.tasks.base import LETTERS, Item, multiple_choice_prompt

# Article bodies run to 25,000 characters; the opening carries the topic and keeps cost down.
NEWS_TEXT_CHARS = 1000
SENTIMENTS = ("positive", "neutral", "negative")


def _opening(text: str, limit: int = NEWS_TEXT_CHARS) -> str:
    text = " ".join(text.split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + " ..."


def masakhanews_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    labels, rows = news_rows(lang, root)
    letters = LETTERS[: len(labels)]
    items = []
    for i, row in enumerate(rows):
        header = (
            "What is the topic of this news article?\n\n"
            f"Headline: {row['headline'].strip()}\nArticle: {_opening(row['text'])}"
        )
        reference = letters[labels.index(row["category"].strip())]
        items.append(Item("masakhanews", lang, f"{i:04d}", multiple_choice_prompt(header, labels), reference,
                          {"letters": letters}))
    return items


def afrisenti_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    items = []
    for i, row in enumerate(afrisenti_rows(lang, root)):
        header = f"What is the sentiment of this tweet?\n\nTweet: {row['tweet'].strip()}"
        reference = LETTERS[SENTIMENTS.index(row["label"].strip())]
        items.append(Item("afrisenti", lang, f"{i:04d}", multiple_choice_prompt(header, list(SENTIMENTS)), reference,
                          {"letters": "ABC"}))
    return items
