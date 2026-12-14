"""Results tables for the paper: overall, per language, translation by direction, writing, held-out split, datasets."""
from inputs import is_local, label, pending_models
from texfmt import DASH, LANG_TEX, esc, num, pct, score, table

GROUP_HEAD = {"knowledge": "Know.", "reasoning": "Reas.", "understanding": "Und.", "translation": "Trans.", "writing": "Writ."}
DATASETS = [
    ("AfriMMLU", "knowledge", "afrimmlu", "Apache 2.0"),
    ("Belebele", "knowledge", "belebele", "CC BY-SA 4.0"),
    ("AfriXNLI", "reasoning", "afrixnli", "Apache 2.0"),
    ("AfriMGSM", "reasoning", "afrimgsm", "Apache 2.0"),
    ("MasakhaNEWS", "understanding", "masakhanews", "CC 4.0 NC (card)"),
    ("AfriSenti", "understanding", "afrisenti", "unclear (CC BY 4.0 / CC BY-NC-SA)"),
    ("MasakhaNER 2.0", "understanding", "masakhaner", "CC 4.0 NC (card)"),
    ("FLORES+ devtest", "translation", "flores", "CC BY-SA 4.0"),
    ("Writing questions", "writing", "writing", "private"),
]
PIDGIN_TASKS = {"masakhanews", "afrisenti", "masakhaner", "writing"}


def _cost(m: dict) -> str:
    return "local" if is_local(m) else num(m["usage"].get("cost_per_1k"), 2)


def overall(inputs: dict) -> str:
    board = inputs["board"]
    groups = board["groups"]
    rows = []
    for m in board["models"]:
        cells = [score(m["groups"].get(g)) for g in groups]
        rows.append([str(m.get("rank", DASH)), esc(label(m)), "yes" if m.get("open_weights") else "no",
                     score(m["overall"]), *cells, _cost(m), num(m["usage"].get("no_answer_pct"))])
    for m in pending_models(inputs):
        rows.append([DASH, esc(label(m)), "yes" if m.get("open_weights") else "no", "pending", *[DASH] * len(groups), DASH, DASH])
    header = ["Rank", "Model", "Open", "Overall", *[GROUP_HEAD.get(g, esc(g)) for g in groups], "\\$/1k", "No ans.\\,\\%"]
    caption = (f"Overall and per-group scores (0 to 100 above chance, \\textpm\\ 95\\% margin), run of {esc(board['run_date'])}. "
               "Ranks are tied when margins overlap. \\$/1k is the measured cost per 1,000 answers; local models have no list price. "
               "Pending models have not finished their run.")
    return table(caption, "tab:overall", "rllr" + "r" * (len(groups) + 3), header, rows, wide=True)


def languages(inputs: dict) -> str:
    board = inputs["board"]
    codes = [lang["code"] for lang in board["languages"]]
    rows = [[esc(label(m)), *[score(m["langs"].get(c)) for c in codes]] for m in board["models"]]
    caption = "Score per language: the mean of the task groups that exist for that language."
    return table(caption, "tab:languages", "l" + "r" * len(codes), ["Model", *[LANG_TEX[c] for c in codes]], rows, wide=True)


def _chrf(scores: list[dict], model: str, lang: str, direction: str) -> float | None:
    for r in scores:
        if r["model"] == model and r["task"] == "flores" and r["lang"] == lang and r["metric"] == f"chrf++_{direction}":
            return r["value"]
    return None


def translation(inputs: dict) -> str:
    codes = [c["code"] for c in inputs["board"]["languages"] if c["code"] != "pcm"]
    rows = []
    for m in inputs["board"]["models"]:
        values = [num(_chrf(inputs["scores"], m["name"], c, d)) for c in codes for d in ("en-xx", "xx-en")]
        if any(v != DASH for v in values):
            rows.append([esc(label(m)), *values])
    header = ["Model", *[f"{c} {arrow}" for c in codes for arrow in ("$\\leftarrow$en", "$\\rightarrow$en")]]
    caption = "FLORES+ chrF++ by direction: into the language from English, and from the language into English."
    return table(caption, "tab:translation", "l" + "r" * 2 * len(codes), header, rows, wide=True)


def datasets(inputs: dict) -> str:
    items = inputs["board"].get("items_per_task", {})
    rows = [[name, group, "yes" if task in PIDGIN_TASKS else "no", str(items.get(task, DASH)), lic]
            for name, group, task, lic in DATASETS]
    caption = "Datasets, task group, Nigerian Pidgin coverage, sampled items per language in this run, and licence."
    return table(caption, "tab:datasets", "lllrl", ["Dataset", "Group", "pcm", "Items", "Licence"], rows)


def splits(inputs: dict) -> str:
    """Public against held-out overall per model, or one sentence while the rescoring is pending."""
    models = [m for m in inputs["board"]["models"] if (m.get("splits") or {}).get("heldout")]
    if not models:
        return "Public and held-out scores are not in this build of the data yet; they appear here once every model is rescored with the private key.\n"
    rows = []
    for m in models:
        pub, held = m["splits"].get("public"), m["splits"]["heldout"]
        gap = num(pub["score"] - held["score"]) if pub else DASH
        rows.append([esc(label(m)), score(pub), score(held), gap])
    caption = "Overall score on the published items and on the private held-out items. A large positive gap suggests exposure to the public items."
    return table(caption, "tab:splits", "lrrr", ["Model", "Public", "Held-out", "Gap"], rows)


def writing(inputs: dict) -> str:
    board = inputs["board"]
    codes = [lang["code"] for lang in board["languages"]]
    rows = []
    for m in board["models"]:
        w = m.get("writing") or {}
        if not any((w.get(c) or {}).get("judge") is not None for c in codes):
            continue
        judge = [num((w.get(c) or {}).get("judge"), 2) for c in codes]
        right = [pct((w.get(c) or {}).get("lang_match")) for c in codes]
        rows.append([esc(label(m)), *judge, *right, num((w.get("yo") or {}).get("tone_ratio"), 2)])
    header = ["Model", *[f"J {c}" for c in codes], *[f"RL {c}" for c in codes], "Tone yo"]
    caption = (f"Writing: judge mark (J, 1 to 5, mean of fluency, correctness and naturalness, judged by {esc(board['judge']['label'])}), "
               "right-language rate (RL, \\% of answers detected in the requested language) and the Yor\\`ub\\'a tone-mark ratio.")
    return table(caption, "tab:writing", "l" + "r" * (2 * len(codes) + 1), header, rows, wide=True)
