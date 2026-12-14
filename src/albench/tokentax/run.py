"""Runs the token tax: free counts from public tokenizers, paid one-token counts (only with --confirm) for the rest."""
import json
from pathlib import Path

from albench.client import ChatClient
from albench.config import BenchConfig, Model
from albench.site.token_tax import export, export_examples, export_pieces
from albench.spend import Budget, BudgetReached
from albench.tokentax.counters import CounterUnavailable, hf_counter, hf_pieces, refusal_fallbacks, tokenizer_sources
from albench.tokentax.extra import with_extras
from albench.tokentax.measure import Counter, count_all, tax
from albench.tokentax.paid import estimate, paid_counter, refused
from albench.tokentax.sample import example_index, sample_sentences
from albench.tokentax.shape import WINDOW, shape

OUT = Path("results/token-tax")


def _record(model: Model, status: str, method: str, sentences: dict, count: Counter | None = None, note: str = "", pieces=None) -> dict:
    row = {"model": model.name, "label": model.label or model.name, "org": model.org, "open_weights": model.open_weights,
           "status": status, "method": method, "sentences": len(next(iter(sentences.values()), [])), "note": note}
    if count is not None:
        counts = count_all(count, sentences)
        cut = {lang: [pieces(t) for t in texts] for lang, texts in sentences.items()} if pieces is not None else None
        row["languages"] = tax(counts, model.input_per_million)
        for lang, cell in row["languages"].items():
            cell.update(shape(sentences[lang], counts[lang], cut[lang] if cut else None))
        row["window"] = WINDOW
        pick = example_index(sentences)
        row["example_tokens"] = {lang: values[pick] for lang, values in counts.items() if values}
        row["counts"] = counts
        if cut is not None:
            row["pieces"] = cut
    return row


def free_counts(models: list[Model], sentences: dict, sources: dict[str, str]) -> tuple[list[dict], list[Model]]:
    """Counts every model with a public tokenizer; returns the rows and the models left for the paid counter."""
    rows, left = [], []
    for m in models:
        if m.name not in sources:
            left.append(m)
            continue
        try:
            rows.append(_record(m, "measured", "tokenizer", sentences, hf_counter(sources[m.name]), pieces=hf_pieces(sources[m.name])))
            print(f"{m.name}: counted with its own tokenizer")
        except CounterUnavailable as err:
            rows.append(_record(m, "pending", "tokenizer", sentences, note=str(err)))
            print(f"{m.name}: pending, {err}")
    return rows, left


def paid_estimate(cfg: BenchConfig, models: list[Model], sentences: dict) -> tuple[str, float]:
    lines, total = [], 0.0
    for m in models:
        calls, tokens, usd = estimate(cfg, m, sentences)
        total += usd
        lines.append(f"  {m.name:22} {calls:>6,} calls  {tokens:>9,} input tokens  ${usd:.4f}")
    return "\n".join(["One-token OpenRouter calls for models with no public tokenizer:", *lines, f"  total ${total:.4f}"]), total


def _refusal_note(model: Model, source: str | None) -> str:
    n = len(refused(model.name))
    if not n:
        return ""
    return f"{n} sentence{'s' if n > 1 else ''} the provider refused to read counted with {source.removeprefix('hf:')}'s tokenizer"


def paid_counts(cfg: BenchConfig, models: list[Model], sentences: dict, budget: Budget) -> list[dict]:
    rows, fallbacks = [], refusal_fallbacks()
    for m in models:
        budget.check(f"token tax {m.name}", estimate(cfg, m, sentences)[2])
        client = ChatClient(cfg.endpoints[m.endpoint], m)
        source = fallbacks.get(m.name)
        count = paid_counter(client, cfg.temperature, m.name, fallback=hf_counter(source) if source else None)
        row = _record(m, "measured", "api", sentences, count)
        row["note"] = _refusal_note(m, source)
        rows.append(row)
        print(f"{m.name}: counted through OpenRouter")
    return rows


def save(rows: list[dict], out: Path = OUT) -> Path:
    """One file per model plus a summary; a later run keeps earlier measured rows it did not redo."""
    out.mkdir(parents=True, exist_ok=True)
    summary = out / "summary.json"
    old = {r["model"]: r for r in json.loads(summary.read_text(encoding="utf-8"))} if summary.exists() else {}
    for row in rows:
        r = {k: v for k, v in row.items() if k != "pieces"}
        if r["status"] == "measured" or old.get(r["model"], {}).get("status") != "measured":
            old[r["model"]] = r
            (out / f"{r['model']}.json").write_text(json.dumps(r, indent=2, ensure_ascii=False), encoding="utf-8")
    summary.write_text(json.dumps(sorted(old.values(), key=lambda r: r["model"]), indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


def token_tax(cfg: BenchConfig, models: list[Model], confirm: bool, budget_for, out: Path = OUT, extras: bool = True) -> None:
    sentences = sample_sentences(cfg.sample_seed)
    sources = tokenizer_sources()
    if extras:
        models, sources = with_extras(models, sources)
    rows, left = free_counts(models, sentences, sources)
    local = [m for m in left if m.endpoint != "openrouter"]
    left = [m for m in left if m.endpoint == "openrouter"]
    rows += [_record(m, "pending", "local", sentences, note="counted through the local endpoint once it is free") for m in local]
    text, _ = paid_estimate(cfg, left, sentences)
    print(text)
    if left and confirm:
        try:
            rows += paid_counts(cfg, left, sentences, budget_for(left))
        except BudgetReached as err:
            print(f"stopped: {err}")
    elif left:
        rows += [_record(m, "pending", "api", sentences, note="needs the paid count (--confirm)") for m in left]
        print("Paid counts skipped. Add --confirm to make the calls priced above.")
    summary = save(rows, out)
    pick = example_index(sentences)
    example = {lang: texts[pick] for lang, texts in sentences.items() if texts}
    print(f"wrote {summary}, {export(summary, example=example)}, {export_examples(summary, sentences)} and {export_pieces(rows)}")
