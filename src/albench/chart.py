"""Draws one SVG bar chart of knowledge accuracy per model and language for the README."""
from html import escape

from albench.languages import LANGUAGES

# Categorical slots in fixed order, one per language (validated default palette).
SERIES = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac"]
TEXT, MUTED, GRID = "#191919", "#666666", "#e6e6e6"
WIDTH, LABEL_W, BAR_H, GAP, GROUP_GAP, TOP = 680, 170, 8, 2, 16, 64


def bar_chart_svg(table: dict[str, dict[str, float]], title: str) -> str:
    """table is {model: {lang: value between 0 and 1}}; models are sorted by mean."""
    langs = [c for c in LANGUAGES if any(c in v for v in table.values())]
    models = sorted(table, key=lambda m: -sum(table[m].values()) / max(len(table[m]), 1))
    group_h = len(langs) * (BAR_H + GAP) - GAP
    height = TOP + len(models) * (group_h + GROUP_GAP) + 28
    plot_w = WIDTH - LABEL_W - 48
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{height}" viewBox="0 0 {WIDTH} {height}" '
        'font-family="system-ui, sans-serif" role="img">',
        f'<rect width="{WIDTH}" height="{height}" fill="#ffffff"/>',
        f'<text x="16" y="24" font-size="16" font-weight="600" fill="{TEXT}">{escape(title)}</text>',
    ]
    for i, code in enumerate(langs):
        x = LABEL_W + i * 96
        parts.append(f'<rect x="{x}" y="38" width="10" height="10" rx="2" fill="{SERIES[i]}"/>')
        parts.append(f'<text x="{x + 16}" y="47" font-size="14" fill="{TEXT}">{escape(LANGUAGES[code].name)}</text>')
    for tick in (0, 25, 50, 75, 100):
        x = LABEL_W + plot_w * tick / 100
        parts.append(f'<line x1="{x}" y1="{TOP - 4}" x2="{x}" y2="{height - 24}" stroke="{GRID}"/>')
        parts.append(f'<text x="{x}" y="{height - 8}" font-size="14" fill="{MUTED}" text-anchor="middle">{tick}%</text>')
    y = TOP
    for model in models:
        parts.append(f'<text x="{LABEL_W - 10}" y="{y + group_h / 2 + 5}" font-size="14" fill="{TEXT}" text-anchor="end">{escape(model)}</text>')
        for i, code in enumerate(langs):
            value = table[model].get(code)
            if value is not None:
                w = max(plot_w * value, 1)
                label = f"{model}, {LANGUAGES[code].name}: {value * 100:.1f}%"
                parts.append(f'<rect x="{LABEL_W}" y="{y}" width="{w:.1f}" height="{BAR_H}" rx="2" fill="{SERIES[i]}"><title>{escape(label)}</title></rect>')
            y += BAR_H + GAP
        y += GROUP_GAP - GAP
    parts.append("</svg>")
    return "\n".join(parts)
