"""Implementations behind each command-line subcommand."""
import json
from pathlib import Path

from albench import star
from albench.batch import BatchApi
from albench.batch_prefill import prefill
from albench.cache import ResponseCache
from albench.chart import bar_chart_svg
from albench.config import SPEND_CAP_ENV, BenchConfig, Model
from albench.tokentax.run import token_tax as run_tax
from albench.datasets.download import RAW_DIR, download_all
from albench.datasets.readers import belebele_rows, read_jsonl
from albench.estimate import estimate_judge, estimate_model, format_estimates
from albench.languages import LANGUAGES
from albench.overview import model_overview, no_answer_markdown, overview_markdown, write_overview_csv
from albench.rating_page import build_rating_page, summarise_ratings
from albench.report import KNOWLEDGE_TASKS, pivot, read_scores, summary_markdown, write_scores
from albench.runner import RunOptions, run_benchmark
from albench.site.export import build_site_data, export_site_data
from albench.site.history import build_history, snapshot_of
from albench.site.preview import PREVIEW_DATE, PREVIEW_RUNS, preview_rows
from albench.scoring.langid import PROFILE_PATH, build_profiles, load_profiles, save_profiles
from albench.spend import Budget, openrouter_usage, unlimited

MOCK = Model("mock", "mock", "mock", 0.0, 0.0, True)
HUMAN_FILE = "human_scores.json"


def download() -> None:
    for problem in download_all():
        print(problem)
    print(f"datasets in {RAW_DIR}")


def build_langid(root: Path = RAW_DIR) -> None:
    samples = {code: sorted({r["flores_passage"] for r in belebele_rows(code, root)}) for code in LANGUAGES if code != "pcm"}
    samples["en"] = sorted({r["flores_passage"] for r in read_jsonl(root / "belebele" / "eng_Latn.jsonl")})
    save_profiles(build_profiles(samples))
    print(f"wrote {PROFILE_PATH}")


def _profiles() -> dict | None:
    try:
        return load_profiles()
    except FileNotFoundError as err:
        print(f"language check off: {err}")
        return None


def _budget(cfg: BenchConfig, models: list[Model]) -> Budget:
    """The spending cap, read against the real OpenRouter total; none for mock and local runs. A paid run without a cap is refused."""
    if not any(m.endpoint == "openrouter" for m in models + [cfg.judge]):
        return unlimited()
    if cfg.spend_cap_usd is None:
        raise SystemExit(f"no spending cap: set {SPEND_CAP_ENV} in .env (or spend_cap_usd in the config) before a paid run")
    budget = Budget(cfg.spend_cap_usd, openrouter_usage(cfg.endpoints["openrouter"]))
    budget.check("start")
    print(f"spending cap ${cfg.spend_cap_usd:.2f}, spent so far ${budget.usage():.2f}")
    return budget


def estimate(cfg: BenchConfig, models: list[Model], tasks: list[str], langs: list[str], limit: int | None,
             batch: bool = False) -> str:
    cache = ResponseCache()
    rows = [estimate_model(cfg, m, tasks, langs, limit, cache, batch) for m in models]
    if "writing" in tasks:
        rows.append(estimate_judge(cfg, len(models), langs, limit, batch))
    return format_estimates(rows)


def run(cfg: BenchConfig, models: list[Model], tasks: list[str], langs: list[str], limit: int | None,
        out: Path, judge: bool = True, batch: bool = False) -> None:
    opts = RunOptions(tasks=tasks, langs=langs, out=out, limit=limit, judge=judge, langid_profiles=_profiles(),
                      budget=_budget(cfg, models))
    if batch:
        prefill(cfg, models, opts, BatchApi(cfg.endpoints["openrouter"]))
    rows = run_benchmark(cfg, models, opts)
    write_scores(rows, out)
    report(out)
    if opts.stopped:
        print(f"STOPPED by the spending cap: {opts.stopped}")
    if opts.failed:
        (out / "failed.json").write_text(json.dumps(opts.failed, indent=2, ensure_ascii=False), encoding="utf-8")
        print(f"FAILED models, not in the results: {', '.join(opts.failed)} (details in {out / 'failed.json'})")
        raise SystemExit(1)
    star.maybe_ask()


def smoke(cfg: BenchConfig, tasks: list[str], langs: list[str], limit: int, local: bool, out: Path) -> None:
    """A run against the mock model (or the local endpoint) with the mock judge. Never calls a paid API."""
    cfg.judge = MOCK
    models = [cfg.model("n-atlas")] if local else [MOCK]
    if any(cfg.endpoints.get(m.endpoint) and m.endpoint != "local" for m in models):
        raise SystemExit("smoke runs only use the mock model or the local endpoint")
    run(cfg, models, tasks, langs, limit, out)


def report(out: Path) -> None:
    rows = read_scores(out)
    human = out / HUMAN_FILE
    if human.exists():
        rows += json.loads(human.read_text(encoding="utf-8"))
    overview = model_overview(rows)
    write_overview_csv(overview, out)
    sections = [overview_markdown(overview), summary_markdown(rows), no_answer_markdown(rows)]
    (out / "summary.md").write_text("\n".join(s for s in sections if s), encoding="utf-8")
    table = pivot(rows, KNOWLEDGE_TASKS, ("accuracy",))
    if table:
        chart = bar_chart_svg(table, "Knowledge and reasoning accuracy by language")
        (out / "chart.svg").write_text(chart, encoding="utf-8")
    print(f"wrote {out / 'summary.md'}, {out / 'models.csv'} and {out / 'chart.svg'}")


def rating_page(results: Path, out: Path, seed: int) -> None:
    page, key = build_rating_page(results, out, seed)
    print(f"wrote {page} (send to raters) and {key} (keep private)")


def ratings_import(files: list[Path], key_path: Path, out: Path) -> None:
    key = json.loads(key_path.read_text(encoding="utf-8"))
    exports = [json.loads(p.read_text(encoding="utf-8")) for p in files]
    rows = summarise_ratings(exports, key)
    (out / HUMAN_FILE).write_text(json.dumps(rows, indent=1), encoding="utf-8")
    print(f"wrote {out / HUMAN_FILE} with {len(rows)} rows")


def site_data(cfg: BenchConfig, results: Path, out: Path, history: Path, preview: bool) -> None:
    if not preview:
        print(f"wrote {export_site_data(results, cfg, out, history)} and history.json")
        return
    runs = [build_site_data(preview_rows(cfg, step=i), cfg, date, preview=True) for i, date in enumerate(PREVIEW_RUNS)]
    target = out.with_name("preview.json")
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(runs[-1], ensure_ascii=False, indent=1), encoding="utf-8")
    past = build_history([snapshot_of(r) for r in runs], runs[-1]["languages"], preview=True)
    out.with_name("preview-history.json").write_text(json.dumps(past, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {target} and preview-history.json (made-up preview data, not for publishing)")


def token_tax(cfg: BenchConfig, models: list[Model], confirm: bool) -> None:
    """Free counts for every model with a public tokenizer; paid one-token counts only with --confirm, under the cap."""
    run_tax(cfg, models, confirm, lambda paid: _budget(cfg, paid))
