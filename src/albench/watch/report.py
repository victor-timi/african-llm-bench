"""The watch report: one markdown section per new model with a proposed config entry, and the stdout summary."""
from albench.watch.candidates import Candidate
from albench.watch.cost import RunCost


def _money(value: float | None) -> str:
    return "n/a" if value is None else f"${value:,.2f}"


def proposed_entry(c: Candidate) -> str:
    """A [[models]] block for config/bench.toml, left unconfirmed until the owner checks slug and price."""
    lines = ["[[models]]", f'name = "{c.name}"', f'label = "{c.label}"', f'org = "{c.maker}"',
             f"open_weights = {str(c.open_weights).lower()}"]
    if c.routed:
        lines += ['endpoint = "openrouter"', f'slug = "{c.slug}"', "confirmed = false",
                  f"input_per_million = {c.input_per_million or 0.0}", f"output_per_million = {c.output_per_million or 0.0}"]
    else:
        lines += ['endpoint = "local"', f'slug = "{c.name}"', "input_per_million = 0.0", "output_per_million = 0.0"]
    return "\n".join(lines)


def tokenizer_line(c: Candidate) -> str:
    return f'"{c.name}" = "hf:{c.hf_repo}"'


def _facts(c: Candidate) -> list[str]:
    price = (f"{_money(c.input_per_million)} in, {_money(c.output_per_million)} out per million tokens"
             if c.routed else "not on OpenRouter (local endpoint only)")
    size = f"{c.params_b:,.1f}B parameters" if c.params_b else "size not listed"
    return [f"- Maker: {c.maker}", f"- Weights: {'open' if c.open_weights else 'closed'}", f"- Price: {price}",
            f"- Context: {f'{c.context:,} tokens' if c.context else 'not listed'}", f"- Size: {size}",
            f"- Found by: {c.found_by}", f"- Link: {c.link}"]


def _costs(c: Candidate, costs: list[RunCost]) -> list[str]:
    if not c.routed:
        return ["- Estimated run: no API cost on the local endpoint; time depends on the machine"]
    return [f"- Estimated {r.size} run: {r.items:,} items, {_money(r.cost_usd)} plus {_money(r.judge_usd)} judge, "
            f"about {r.hours:.1f} h (thinking tokens not counted)" for r in costs]


def _free_step(c: Candidate) -> list[str]:
    if not c.open_weights or not c.hf_repo:
        return ["- Token tax: paid one-token count through OpenRouter, waits for the owner"]
    if c.tokenizer_free:
        return ["- Token tax: tokenizer is public, queued for the free count; add to config/tokenizers.toml:", "",
                "```toml", tokenizer_line(c), "```"]
    return [f"- Token tax: not free yet, {c.tokenizer_note}"]


def section(c: Candidate, costs: list[RunCost]) -> str:
    body = [f"## {c.label}", "", *_facts(c), *_costs(c, costs), *_free_step(c), "",
            "Proposed entry for config/bench.toml (not added; the owner approves):", "", "```toml", proposed_entry(c), "```"]
    return "\n".join(body)


def report_markdown(date: str, sections: list[str], checked: dict[str, int]) -> str:
    counts = ", ".join(f"{n:,} on {source}" for source, n in checked.items())
    head = [f"# New-model watch, {date}", "", f"{len(sections)} new since the last check ({counts} looked at).",
            "Paid steps (bench run, paid token count) never run from the watch; each waits for the owner's go."]
    return "\n\n".join(["\n".join(head), *sections]) + "\n"


def summary_line(found: list[Candidate], checked: dict[str, int], report_path=None) -> str:
    looked = ", ".join(f"{n} {source}" for source, n in checked.items())
    if not found:
        return f"watch: nothing new ({looked} checked)"
    names = ", ".join(c.label for c in found[:5]) + (f" and {len(found) - 5} more" if len(found) > 5 else "")
    return f"watch: {len(found)} new ({names}); report {report_path}"
