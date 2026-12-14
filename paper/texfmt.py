"""Small LaTeX formatting helpers shared by the table and figure builders."""

Z95 = 1.96
DASH = "--"
LANG_TEX = {"en": "English", "yo": "Yor\\`ub\\'a", "ig": "Igbo", "ha": "Hausa", "pcm": "Nigerian Pidgin", "sw": "Kiswahili"}
_SPECIAL = {"\\": r"\textbackslash{}", "&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_",
            "{": r"\{", "}": r"\}", "~": r"\textasciitilde{}", "^": r"\textasciicircum{}"}


def esc(text: object) -> str:
    """Escape plain text for LaTeX."""
    return "".join(_SPECIAL.get(ch, ch) for ch in str(text))


def num(value: float | None, digits: int = 1) -> str:
    return DASH if value is None else f"{value:.{digits}f}"


def score(cell: dict | None, digits: int = 1) -> str:
    """A 0 to 100 score with its 95% margin, or a dash when there is no result."""
    if not cell or cell.get("score") is None:
        return DASH
    if cell.get("se") is None:
        return num(cell["score"], digits)
    return f"{cell['score']:.{digits}f}\\,\\textpm\\,{Z95 * cell['se']:.{digits}f}"


def pct(value: float | None, digits: int = 0) -> str:
    return DASH if value is None else f"{100 * value:.{digits}f}"


def macro(name: str, value: object) -> str:
    return f"\\newcommand{{\\{name}}}{{{value}}}\n"


def table(caption: str, label: str, spec: str, header: list[str], rows: list[list[str]], wide: bool = False) -> str:
    """A booktabs table with caption and label; `wide` spans both columns."""
    env = "table*" if wide else "table"
    lines = [f"\\begin{{{env}}}[t]", "\\centering", "\\small", f"\\caption{{{caption}}}", f"\\label{{{label}}}",
             *(["\\resizebox{\\textwidth}{!}{%"] if wide else []),
             f"\\begin{{tabular}}{{{spec}}}", "\\toprule", " & ".join(header) + " \\\\", "\\midrule"]
    lines += [" & ".join(r) + " \\\\" for r in rows]
    lines += ["\\bottomrule", "\\end{tabular}" + ("}" if wide else ""), f"\\end{{{env}}}", ""]
    return "\n".join(lines)


def listing(names: list[str]) -> str:
    """Names joined for running text: "A", "A and B", "A, B and C", or "none"."""
    if not names:
        return "none"
    if len(names) == 1:
        return names[0]
    return ", ".join(names[:-1]) + " and " + names[-1]
