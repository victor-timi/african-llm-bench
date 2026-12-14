"""The unit every task produces: one prompt for one model, with its reference."""
from dataclasses import dataclass, field

LETTERS = "ABCDEFGH"


@dataclass(frozen=True)
class Item:
    task: str
    lang: str
    item_id: str
    prompt: str
    reference: str = ""
    meta: dict = field(default_factory=dict)

    @property
    def messages(self) -> list[dict]:
        return [{"role": "user", "content": self.prompt}]


def multiple_choice_prompt(header: str, options: list[str]) -> str:
    lines = [header, ""]
    lines += [f"{letter}. {text}" for letter, text in zip(LETTERS, options)]
    letters = list(LETTERS[: len(options)])
    choice_list = ", ".join(letters[:-1]) + f" or {letters[-1]}"
    lines += ["", f"Answer with the letter of the correct option ({choice_list}) only."]
    return "\n".join(lines)
