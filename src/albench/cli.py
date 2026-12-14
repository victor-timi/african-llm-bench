"""Command-line entry point: albench <command>."""
import argparse
from pathlib import Path

from albench import commands, star
from albench.config import DEFAULT_CONFIG, load_config
from albench.env import load_dotenv
from albench.languages import LANGUAGES
from albench.tasks.registry import BUILDERS
from albench.watch.run import WATCH_DIR, WatchOptions, watch


def _common(p: argparse.ArgumentParser) -> None:
    p.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    p.add_argument("--models", nargs="*", help="model names from the config (default: all)")
    p.add_argument("--tasks", nargs="*", default=list(BUILDERS), choices=list(BUILDERS))
    p.add_argument("--langs", nargs="*", default=list(LANGUAGES), choices=list(LANGUAGES))
    p.add_argument("--limit", type=int, help="items per task and language, for small runs")
    p.add_argument("--batch", action="store_true", help="send batch-capable models through the half-price batch API")


def parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(prog="albench", description=__doc__)
    sub = p.add_subparsers(dest="command", required=True)
    sub.add_parser("download", help="fetch the datasets into data/raw")
    sub.add_parser("build-langid", help="build language ID profiles from downloaded Belebele text")
    _common(sub.add_parser("estimate", help="print expected tokens and cost per model"))
    run = sub.add_parser("run", help="run models (paid calls for remote models)")
    _common(run)
    run.add_argument("--out", type=Path, default=Path("results"))
    run.add_argument("--no-judge", action="store_true")
    run.add_argument("--confirm", action="store_true", help="required to make API calls")
    run.add_argument("--allow-unconfirmed", action="store_true", help="run models whose slug and price are not confirmed")
    smoke = sub.add_parser("smoke", help="tiny run with the mock model or the local endpoint")
    _common(smoke)
    smoke.add_argument("--local", action="store_true", help="use the local endpoint model instead of the mock")
    smoke.add_argument("--out", type=Path, default=Path("results/smoke"))
    report = sub.add_parser("report", help="rebuild summary.md and chart.svg from scores.json")
    report.add_argument("--out", type=Path, default=Path("results"))
    page = sub.add_parser("rating-page", help="build the blind rating page from a run's writing answers")
    page.add_argument("--results", type=Path, default=Path("results"))
    page.add_argument("--out", type=Path, default=Path("results/rating"))
    page.add_argument("--seed", type=int, default=0)
    imp = sub.add_parser("ratings-import", help="unblind rater exports into human scores")
    imp.add_argument("files", nargs="+", type=Path)
    imp.add_argument("--key", type=Path, default=Path("results/rating/key.json"))
    imp.add_argument("--out", type=Path, default=Path("results"))
    sub.add_parser("star", help="star the bench on GitHub with your gh login (or print the link)")
    tax = sub.add_parser("token-tax", help="count each model's tokens for the same sentences in every language against English")
    tax.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    tax.add_argument("--models", nargs="*", help="model names from the config (default: all)")
    tax.add_argument("--confirm", action="store_true", help="make the paid one-token calls priced in the printed estimate")
    site = sub.add_parser("site-data", help="write the leaderboard site's data file from a run")
    site.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    site.add_argument("--results", type=Path, default=Path("results"))
    site.add_argument("--out", type=Path, default=Path("web/src/data/leaderboard.json"))
    site.add_argument("--history", type=Path, default=Path("history"), help="folder of dated run snapshots")
    site.add_argument("--preview", action="store_true", help="write made-up data for designing the site (never published)")
    w = sub.add_parser("watch", help="report new models on OpenRouter and Hugging Face once each; free, no key")
    w.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    w.add_argument("--out", type=Path, default=WATCH_DIR, help="seen list, token tax queue and dated reports")
    w.add_argument("--no-notify", action="store_true", help="no macOS notification")
    return p


def _selected_models(cfg, names):
    return [cfg.model(n) for n in names] if names else cfg.models


def main(argv: list[str] | None = None) -> None:
    load_dotenv()
    args = parser().parse_args(argv)
    if args.command == "download":
        return commands.download()
    if args.command == "build-langid":
        return commands.build_langid()
    if args.command == "star":
        return star.star()
    if args.command == "report":
        return commands.report(args.out)
    if args.command == "rating-page":
        return commands.rating_page(args.results, args.out, args.seed)
    if args.command == "ratings-import":
        return commands.ratings_import(args.files, args.key, args.out)
    cfg = load_config(args.config)
    if args.command == "token-tax":
        return commands.token_tax(cfg, _selected_models(cfg, args.models), args.confirm)
    if args.command == "watch":
        watch(cfg, WatchOptions(out=args.out, notify=None) if args.no_notify else WatchOptions(out=args.out))
        return None
    if args.command == "site-data":
        return commands.site_data(cfg, args.results, args.out, args.history, args.preview)
    if args.command == "smoke":
        return commands.smoke(cfg, args.tasks, args.langs, args.limit or 3, args.local, args.out)
    models = _selected_models(cfg, args.models)
    print(commands.estimate(cfg, models, args.tasks, args.langs, args.limit, args.batch))
    if args.command == "estimate":
        return None
    uses_judge = "writing" in args.tasks and not args.no_judge
    unconfirmed = [m.name for m in models + ([cfg.judge] if uses_judge else []) if not m.confirmed]
    if unconfirmed and not args.allow_unconfirmed:
        raise SystemExit(f"Not confirmed in config (slug and price): {', '.join(unconfirmed)}")
    if not args.confirm:
        raise SystemExit("Dry run only. Add --confirm to make the API calls priced above.")
    commands.run(cfg, models, args.tasks, args.langs, args.limit, args.out, judge=uses_judge, batch=args.batch)


if __name__ == "__main__":
    main()
