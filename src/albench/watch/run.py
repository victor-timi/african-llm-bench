"""Runs the watch: list, compare with the board and the seen list, report each new model once, queue free counts.

Never makes a paid call: the bench run and the paid token count only appear as estimates in the report.
"""
from collections.abc import Callable
from dataclasses import asdict, dataclass, field
from datetime import datetime, timedelta, timezone
from pathlib import Path

from albench.config import BenchConfig
from albench.tokentax.counters import tokenizer_sources
from albench.watch.board import add_routed_repos, board
from albench.watch.candidates import Candidate
from albench.watch.cost import run_costs, sizes
from albench.watch.fetch import Getter, get_json, hf_models, openrouter_models
from albench.watch.filters import LOOKBACK_DAYS
from albench.watch.find import check_tokenizers, hf_new, openrouter_new
from albench.watch.notify import notify_mac
from albench.watch.report import report_markdown, section, summary_line, tokenizer_line
from albench.watch.state import WATCH_DIR, load_seen, queue_token_tax, save_new, save_seen

# Dates in reports are the owner's (West Africa Time, UTC+1), not the machine clock's.
WAT = timezone(timedelta(hours=1))


@dataclass
class WatchOptions:
    out: Path = WATCH_DIR
    lookback_days: int = LOOKBACK_DAYS
    notify: Callable[[str, str], bool] | None = notify_mac
    get: Getter = get_json
    now: datetime | None = None
    tokenizers: dict[str, str] | None = None
    # Dataset roots for the cost estimate (tests point them at fixtures).
    roots: dict = field(default_factory=dict)


def _listing(source: str, fetch, problems: list[str]) -> list[dict] | None:
    try:
        return fetch()
    except (OSError, ValueError) as err:
        problems.append(f"{source} unreachable: {getattr(err, 'code', '') or err}")
        return None


def _find(cfg: BenchConfig, opts: WatchOptions, seen: dict, now: datetime) -> tuple[list[Candidate], dict[str, int]]:
    problems: list[str] = []
    catalogue = _listing("OpenRouter", lambda: openrouter_models(opts.get), problems)
    b = board(cfg, tokenizer_sources() if opts.tokenizers is None else opts.tokenizers)
    add_routed_repos(b, catalogue or [])
    listing = _listing("Hugging Face", lambda: hf_models(b.authors, opts.get), problems)
    for line in problems:
        print(line)
    if catalogue is None and listing is None:
        raise SystemExit("watch: no source reachable")
    routed = openrouter_new(catalogue or [], b, seen, opts.lookback_days, now)
    check_tokenizers(routed, opts.get)
    found = routed + hf_new(listing or [], b, routed, seen, opts.lookback_days, now)
    return found, {"OpenRouter": len(catalogue or []), "Hugging Face": len(listing or [])}


def _write_report(out: Path, date: str, sections: list[str], checked: dict[str, int]) -> Path:
    path = out / "reports" / f"{date}.md"
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        path.write_text(path.read_text(encoding="utf-8") + "\n" + "\n\n".join(sections) + "\n", encoding="utf-8")
    else:
        path.write_text(report_markdown(date, sections, checked), encoding="utf-8")
    return path


def _record(cfg: BenchConfig, opts: WatchOptions, found: list[Candidate], date: str) -> tuple[list[str], list[dict]]:
    counted = sizes(cfg, **opts.roots) if any(c.routed for c in found) else {}
    sections, entries = [], []
    for c in found:
        costs = run_costs(c.input_per_million or 0.0, c.output_per_million or 0.0, counted) if c.routed else []
        sections.append(section(c, costs))
        entries.append({**asdict(c), "name": c.name, "markdown": sections[-1]})
    queue_token_tax(opts.out, [{"name": c.name, "source": f"hf:{c.hf_repo}", "line": tokenizer_line(c), "added": date}
                               for c in found if c.tokenizer_free])
    return sections, entries


def watch(cfg: BenchConfig, opts: WatchOptions | None = None) -> list[Candidate]:
    opts = opts or WatchOptions()
    now = opts.now or datetime.now(timezone.utc)
    date = now.astimezone(WAT).date().isoformat()
    seen = load_seen(opts.out)
    found, checked = _find(cfg, opts, seen, now)
    sections, entries = _record(cfg, opts, found, date)
    save_new(opts.out, entries)
    path = _write_report(opts.out, date, sections, checked) if found else None
    seen.update({c.key: date for c in found})
    # A model found on OpenRouter is not reported again when its weights repo shows up on Hugging Face.
    seen.update({f"hf:{c.hf_repo}": date for c in found if c.routed and c.hf_repo})
    save_seen(opts.out, seen)
    line = summary_line(found, checked, path)
    print(line)
    if found and opts.notify:
        opts.notify("African LLM Bench", line.removeprefix("watch: "))
    return found
