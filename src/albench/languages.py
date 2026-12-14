"""The benchmark's languages and their codes in each dataset."""
from dataclasses import dataclass


@dataclass(frozen=True)
class Language:
    code: str
    name: str
    irokobench: str | None
    belebele: str | None
    flores: str | None
    masakhane: str | None  # MasakhaNEWS, AfriSenti and MasakhaNER 2.0 folder name


LANGUAGES: dict[str, Language] = {
    "yo": Language("yo", "Yorùbá", "yor", "yor_Latn", "yor_Latn", "yor"),
    "ig": Language("ig", "Igbo", "ibo", "ibo_Latn", "ibo_Latn", "ibo"),
    "ha": Language("ha", "Hausa", "hau", "hau_Latn", "hau_Latn", "hau"),
    "pcm": Language("pcm", "Nigerian Pidgin", None, None, None, "pcm"),
    "sw": Language("sw", "Kiswahili", "swa", "swh_Latn", "swh_Latn", "swa"),
}


def get_language(code: str) -> Language:
    if code not in LANGUAGES:
        raise ValueError(f"Unknown language code {code!r}; expected one of {sorted(LANGUAGES)}")
    return LANGUAGES[code]
