"""Layer 2: FLORES+ devtest translation in both directions."""
from pathlib import Path

from albench.datasets.download import RAW_DIR
from albench.datasets.readers import flores_pairs
from albench.languages import get_language
from albench.tasks.base import Item


def translation_prompt(source_name: str, target_name: str, text: str) -> str:
    return f"Translate the following text from {source_name} to {target_name}. Reply with the translation only.\n\n{text}"


def flores_items(lang: str, root: Path = RAW_DIR) -> list[Item]:
    name = get_language(lang).name
    items = []
    for key, english, target in flores_pairs(lang, root):
        items.append(Item("flores", lang, f"en-xx-{key}", translation_prompt("English", name, english), target, {"direction": "en-xx"}))
        items.append(Item("flores", lang, f"xx-en-{key}", translation_prompt(name, "English", target), english, {"direction": "xx-en"}))
    return items
