"""Plain TikZ bar charts (no pgfplots), so the figures need nothing beyond the tikz package."""
from inputs import label
from tex_tokentax import by_ratio, mean_ratio
from texfmt import Z95, esc

ROW = 0.42
WIDTH = 7.0


def _bars(entries: list[tuple[str, float, float | None]], top: float, axis: str, ticks: list[float]) -> str:
    """Horizontal bars, one per (label, value, margin), scaled so `top` fills the width."""
    scale = WIDTH / top
    out = ["\\begin{tikzpicture}[font=\\scriptsize]"]
    for i, (name, value, margin) in enumerate(entries):
        y = -i * ROW
        out.append(f"\\node[anchor=east] at (-0.1,{y:.2f}) {{{name}}};")
        out.append(f"\\fill[black!55] (0,{y - 0.14:.2f}) rectangle ({value * scale:.3f},{y + 0.14:.2f});")
        if margin:
            lo, hi = max(0.0, value - margin) * scale, min(top, value + margin) * scale
            out.append(f"\\draw ({lo:.3f},{y:.2f}) -- ({hi:.3f},{y:.2f});")
    bottom = -len(entries) * ROW
    out.append(f"\\draw (0,{bottom + 0.1:.2f}) -- ({WIDTH},{bottom + 0.1:.2f});")
    for t in ticks:
        out.append(f"\\draw ({t * scale:.3f},{bottom + 0.1:.2f}) -- ++(0,-0.08) node[below] {{{t:g}}};")
    out.append(f"\\node[below] at ({WIDTH / 2:.2f},{bottom - 0.35:.2f}) {{{axis}}};")
    out.append("\\end{tikzpicture}")
    return "\n".join(out)


def _figure(body: str, caption: str, label_key: str) -> str:
    return "\n".join(["\\begin{figure}[t]", "\\centering", body, f"\\caption{{{caption}}}", f"\\label{{{label_key}}}",
                      "\\end{figure}", ""])


def overall(inputs: dict) -> str:
    entries = [(esc(label(m)), m["overall"]["score"], Z95 * m["overall"]["se"] if m["overall"].get("se") else None)
               for m in inputs["board"]["models"] if m.get("overall")]
    if not entries:
        return ""
    body = _bars(entries, 100.0, "Overall score (0 to 100 above chance)", [0, 25, 50, 75, 100])
    return _figure(body, "Overall score per model with its 95\\% margin.", "fig:overall")


def tokentax(inputs: dict) -> str:
    models = by_ratio(inputs["tax"])
    if not models:
        return ""
    entries = [(esc(label(m)), mean_ratio(m), None) for m in models]
    top = max(3.0, float(int(max(v for _, v, _ in entries)) + 1))
    body = _bars(entries, top, "Mean token ratio to English (1 = no tax)", [float(t) for t in range(int(top) + 1)])
    return _figure(body, "Mean token tax over Yor\\`ub\\'a, Igbo, Hausa and Kiswahili for each counted model.", "fig:tokentax")
