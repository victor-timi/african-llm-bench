"""Writes the paper's tables, figures and number macros as .tex fragments from the repository's result files.

Run it again after new results land and every number in the paper follows. Usage:
    python paper/build_tables.py [--root REPO] [--results results/combined] [--out paper/generated]
"""
import argparse
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))

import inputs as data  # noqa: E402
import tex_figures  # noqa: E402
import tex_macros  # noqa: E402
import tex_tables  # noqa: E402
import tex_tokentax  # noqa: E402


def fragments(inp: dict) -> dict[str, str]:
    """File name to LaTeX source for every generated fragment."""
    return {
        "macros.tex": tex_macros.build(inp),
        "tab_datasets.tex": tex_tables.datasets(inp),
        "tab_overall.tex": tex_tables.overall(inp),
        "tab_languages.tex": tex_tables.languages(inp),
        "tab_translation.tex": tex_tables.translation(inp),
        "tab_writing.tex": tex_tables.writing(inp),
        "tab_splits.tex": tex_tables.splits(inp),
        "tab_tokentax.tex": tex_tokentax.ratios(inp["tax"]),
        "tab_tokenshape.tex": tex_tokentax.shape(inp["tax"]),
        "fig_overall.tex": tex_figures.overall(inp),
        "fig_tokentax.tex": tex_figures.tokentax(inp),
    }


def write(files: dict[str, str], out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    for name, text in files.items():
        (out / name).write_text(text, encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--root", type=Path, default=data.ROOT)
    parser.add_argument("--results", default="results/combined")
    parser.add_argument("--out", type=Path, default=Path(__file__).resolve().parent / "generated")
    args = parser.parse_args(argv)
    inp = data.load(args.root, args.results)
    files = fragments(inp)
    write(files, args.out)
    waiting = [data.label(m) for m in data.pending_models(inp)]
    tax_waiting = [data.label(m) for m in tex_tokentax.pending(inp["tax"])]
    sys.stdout.write(f"wrote {len(files)} fragments to {args.out}\n")
    sys.stdout.write(f"scores pending: {', '.join(waiting) or 'none'}\n")
    sys.stdout.write(f"token tax pending: {', '.join(tax_waiting) or 'none'}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
