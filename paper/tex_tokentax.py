"""Token tax tables: the ratio to English per model, and the shape measures per language."""
from statistics import mean

from inputs import label
from texfmt import DASH, LANG_TEX, esc, num, pct, table

TAX_LANGS = ("yo", "ig", "ha", "sw")
METHOD = {"tokenizer": "tokenizer file", "api": "provider count", "local": "local count"}


def measured(tax: dict) -> list[dict]:
    return [m for m in tax.get("models", []) if m.get("status") == "measured" and m.get("languages")]


def pending(tax: dict) -> list[dict]:
    return [m for m in tax.get("models", []) if not (m.get("status") == "measured" and m.get("languages"))]


def mean_ratio(model: dict) -> float | None:
    values = [model["languages"][c]["ratio"] for c in TAX_LANGS if c in model["languages"]]
    return mean(values) if values else None


def by_ratio(tax: dict) -> list[dict]:
    return sorted(measured(tax), key=lambda m: mean_ratio(m) or 0.0)


def ratios(tax: dict) -> str:
    rows = [[esc(label(m)), METHOD.get(m.get("method"), esc(m.get("method", ""))),
             *[num(m["languages"].get(c, {}).get("ratio"), 2) for c in TAX_LANGS], num(mean_ratio(m), 2)]
            for m in by_ratio(tax)]
    rows += [[esc(label(m)), METHOD.get(m.get("method"), esc(m.get("method", ""))), *[DASH] * len(TAX_LANGS), "pending"]
             for m in pending(tax)]
    caption = (f"Token tax: tokens for the same FLORES+ sentences in each language divided by the tokens for English "
               f"(1.00 = no tax), counted on {esc(tax.get('date') or 'pending')}. Pending models are not counted yet.")
    header = ["Model", "Method", *[LANG_TEX[c] for c in TAX_LANGS], "Mean"]
    return table(caption, "tab:tokentax", "ll" + "r" * (len(TAX_LANGS) + 1), header, rows, wide=True)


def lang_mean(tax: dict, lang: str, key: str) -> float | None:
    values = [m["languages"][lang][key] for m in measured(tax)
              if lang in m["languages"] and m["languages"][lang].get(key) is not None]
    return mean(values) if values else None


def window_share(tax: dict, lang: str) -> float | None:
    """Words that fit in the same context window, as a share of English, averaged over counted models."""
    shares = [m["languages"][lang]["words_in_window"] / m["languages"]["en"]["words_in_window"]
              for m in measured(tax) if lang in m["languages"] and m["languages"]["en"].get("words_in_window")]
    return mean(shares) if shares else None


def _range(tax: dict, lang: str) -> str:
    values = [m["languages"][lang]["ratio"] for m in measured(tax) if lang in m["languages"]]
    return f"{min(values):.2f}--{max(values):.2f}" if values else DASH


def shape(tax: dict) -> str:
    rows = []
    for lang in ("en", *TAX_LANGS):
        rows.append([LANG_TEX[lang], _range(tax, lang), num(lang_mean(tax, lang, "tokens_per_word"), 2),
                     num(lang_mean(tax, lang, "chars_per_token"), 2), pct(lang_mean(tax, lang, "lone_marks"), 1),
                     pct(window_share(tax, lang))])
    caption = ("Token tax measures per language, averaged over the counted models: ratio range across models, tokens per word, "
               "characters per token, share of tokens that are a lone tone mark or accent (\\%), and words that fit in the same "
               "context window as a share of English (\\%).")
    header = ["Language", "Ratio range", "Tok./word", "Chars/tok.", "Lone mark \\%", "Window \\%"]
    return table(caption, "tab:tokenshape", "lrrrrr", header, rows)
