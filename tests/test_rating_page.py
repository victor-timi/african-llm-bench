import json

import pytest

from albench.rating_page import (
    DATA_MARKER, SCRIPT_MARKER, STRINGS_MARKER, STYLE_MARKER, RatingTemplateError,
    blind, build_rating_page, render_page, summarise_ratings,
)


def _write_items(results, models):
    for model in models:
        path = results / "items" / model / "writing_yo.jsonl"
        path.parent.mkdir(parents=True)
        lines = []
        for qid in ("faith-01", "verse-01"):
            meta = {"question": f"Q {qid}", "question_en": f"Q {qid}", "prompt_lang": "en"}
            lines.append(json.dumps({"item_id": qid, "output": f"{model} says hi to {qid}", "meta": meta}))
        path.write_text("\n".join(lines) + "\n")


def test_page_hides_model_names_and_key_maps_back(tmp_path):
    _write_items(tmp_path, ["kimi-secret", "glm-secret"])
    page, key_path = build_rating_page(tmp_path, tmp_path / "rating", seed=1)
    html = page.read_text()
    key = json.loads(key_path.read_text())
    data = json.loads(html.split("const DATA = ", 1)[1].split(";\n", 1)[0])
    names = {"kimi-secret", "glm-secret"}
    assert not any(f'"{n}"' in html for n in names)
    assert len(data["items"]) == 2 and all(len(i["answers"]) == 2 for i in data["items"])
    assert {v["model"] for v in key.values()} == names
    assert set(key) == {a["aid"] for i in data["items"] for a in i["answers"]}


def test_order_is_shuffled_reproducibly_by_seed():
    grouped = {("yo", f"q{i}"): {f"m{j}": {"output": f"{i}-{j}", "meta": {"question_en": "x"}} for j in range(5)}
               for i in range(6)}
    texts = lambda data: [[a["text"] for a in item["answers"]] for item in data["items"]]
    assert texts(blind(grouped, 7)[0]) == texts(blind(grouped, 7)[0])
    assert texts(blind(grouped, 7)[0]) != texts(blind(grouped, 8)[0])


def test_export_unblinds_to_mean_score_per_model():
    key = {"a1": {"model": "m1", "lang": "yo", "qid": "q"}, "a2": {"model": "m2", "lang": "yo", "qid": "q"}}
    exports = [
        {"version": 1, "rater": "r1", "scores": [{"aid": "a1", "qid": "q", "lang": "yo", "score": 4},
                                                 {"aid": "a2", "qid": "q", "lang": "yo", "score": 2}]},
        {"version": 1, "rater": "r2", "scores": [{"aid": "a1", "qid": "q", "lang": "yo", "score": 5},
                                                 {"aid": "a2", "qid": "q", "lang": "yo", "score": 9},
                                                 {"aid": "zz", "qid": "q", "lang": "yo", "score": 3}]},
    ]
    rows = {r["model"]: r for r in summarise_ratings(exports, key)}
    assert rows["m1"]["value"] == 4.5 and rows["m1"]["n"] == 2
    assert rows["m2"]["value"] == 2.0 and rows["m2"]["n"] == 1


def test_answer_text_cannot_close_the_script_tag(tmp_path):
    template = tmp_path / "t.html"
    template.write_text(f"<style>{STYLE_MARKER}</style><script>const DATA = {DATA_MARKER};const T = {STRINGS_MARKER};{SCRIPT_MARKER}</script>")
    html = render_page({"items": [{"answers": [{"text": "</script><b>x"}]}]}, template)
    assert html.count("</script>") == 1


def test_page_inlines_styles_script_and_copy(tmp_path):
    _write_items(tmp_path, ["m1"])
    page, _ = build_rating_page(tmp_path, tmp_path / "rating")
    html = page.read_text()
    for marker in (DATA_MARKER, STRINGS_MARKER, STYLE_MARKER, SCRIPT_MARKER):
        assert marker not in html
    assert "Rate AI answers in your language" in html and "--ember" in html and "function exportScores" in html


def test_template_without_markers_is_rejected(tmp_path):
    template = tmp_path / "t.html"
    template.write_text("<html></html>")
    with pytest.raises(RatingTemplateError):
        render_page({"items": []}, template)


def test_three_criterion_export_gives_each_criterion_and_the_mean():
    key = {"a1": {"model": "m1", "lang": "ha", "qid": "q"}}
    exports = [{"version": 2, "rater": "r1", "scores": [
        {"aid": "a1", "qid": "q", "lang": "ha", "correct": 5, "fluent": 3, "natural": 4, "note": ""},
        {"aid": "a1", "qid": "q", "lang": "ha", "correct": 4, "fluent": 7},
    ]}]
    rows = {r["metric"]: r for r in summarise_ratings(exports, key)}
    assert rows["rating_correct"]["value"] == 4.5 and rows["rating_correct"]["n"] == 2
    assert rows["rating_fluent"]["value"] == 3.0 and rows["rating_fluent"]["n"] == 1
    assert rows["rating"]["value"] == 4.0 and rows["rating"]["n"] == 2
