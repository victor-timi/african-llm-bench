"""The new-model watch against recorded OpenRouter and Hugging Face listings; no network."""
import json
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

import pytest

from albench.config import parse_config
from albench.watch.fetch import HF_API, OPENROUTER_MODELS
from albench.watch.run import WatchOptions, watch

FIXTURES = Path(__file__).parent / "fixtures" / "watch"
NOW = datetime(2026, 12, 14, 12, tzinfo=timezone.utc)


def _fixture(name: str):
    return json.loads((FIXTURES / name).read_text(encoding="utf-8"))


def fake_get(url: str):
    """Answers the watch's requests from the fixtures, by URL."""
    if url == OPENROUTER_MODELS:
        return _fixture("openrouter.json")
    if url.startswith(f"{HF_API}/zai-org/GLM-5.4?"):
        return _fixture("hf_glm54.json")
    query = dict(urllib.parse.parse_qsl(urllib.parse.urlsplit(url).query))
    if query.get("filter") == "yo":
        return _fixture("hf_language.json")
    if query.get("author") == "zai-org":
        return _fixture("hf_org.json")
    return []


@pytest.fixture
def board_cfg():
    return parse_config({
        "endpoints": {"openrouter": {"base_url": "https://example.invalid/v1", "api_key_env": "OPENROUTER_API_KEY"}},
        "run": {"expected_output_tokens": {"afrimmlu": 10, "writing": 100, "judge": 20},
                "fallback_items": {"afrimmlu": 500, "writing": 50}},
        "judge": {"name": "judge", "endpoint": "openrouter", "slug": "j/j", "input_per_million": 1.0, "output_per_million": 2.0},
        "models": [{"name": "glm-5.3", "endpoint": "openrouter", "slug": "z-ai/glm-5.3", "org": "Z.ai", "open_weights": True}],
    })


@pytest.fixture
def run_watch(board_cfg, tmp_path):
    notes = []

    def run(get=fake_get):
        opts = WatchOptions(out=tmp_path / "watch", get=get, now=NOW, notify=lambda t, m: notes.append(m) or True,
                            tokenizers={"glm-5.3": "hf:zai-org/GLM-5.3"},
                            roots={"data_root": tmp_path / "none", "writing_root": tmp_path / "none"})
        return {c.key: c for c in watch(board_cfg, opts)}, opts.out
    run.notes = notes
    return run


EXPECTED = {"openrouter:z-ai/glm-5.4", "openrouter:openai/gpt-6.3-astra", "hf:lab/Yoruba-Chat-8B", "hf:zai-org/GLM-5.4-Air"}


def test_new_models_detected_and_board_models_skipped(run_watch):
    found, _ = run_watch()
    assert set(found) == EXPECTED
    assert found["hf:lab/Yoruba-Chat-8B"].found_by == "Hugging Face, tagged yo, ha"
    assert found["hf:zai-org/GLM-5.4-Air"].found_by == "Hugging Face, maker on the board"


def test_already_seen_models_are_reported_once(run_watch):
    run_watch()
    found, out = run_watch()
    assert found == {}
    assert run_watch.notes and len(run_watch.notes) == 1
    assert set(json.loads((out / "seen.json").read_text())) == EXPECTED | {"hf:zai-org/GLM-5.4"}
    assert json.loads((out / "new.json").read_text()) == []


def test_repacks_finetunes_quiet_and_variants_filtered(run_watch):
    found, _ = run_watch()
    for key in ("hf:someone/Yoruba-Chat-8B-GGUF", "hf:someone/Yoruba-Chat-8B-AWQ", "hf:zai-org/GLM-5.4-FP8",
                "hf:student/tiny-yo-tune", "hf:student/micro-yo", "hf:student/quiet-yo-model", "hf:lab/Old-Yoruba-7B", "hf:zai-org/GLM-5.4",
                "openrouter:openai/gpt-6.3-astra:batch", "openrouter:~google/gemini-latest",
                "openrouter:google/image-maker", "openrouter:acme/old-model"):
        assert key not in found


def test_open_and_closed_classified(run_watch):
    found, _ = run_watch()
    glm, astra = found["openrouter:z-ai/glm-5.4"], found["openrouter:openai/gpt-6.3-astra"]
    assert glm.open_weights and glm.hf_repo == "zai-org/GLM-5.4" and glm.tokenizer_free
    assert not astra.open_weights and not astra.tokenizer_free
    assert (astra.input_per_million, astra.output_per_million, astra.context) == (8.0, 40.0, 1_050_000)
    air = found["hf:zai-org/GLM-5.4-Air"]
    assert air.open_weights and not air.tokenizer_free and "gated" in air.tokenizer_note


def test_report_written_with_estimate_and_proposed_entry(run_watch):
    _, out = run_watch()
    text = (out / "reports" / "2026-12-14.md").read_text()
    assert text.startswith("# New-model watch, 2026-12-14") and "4 new since the last check" in text
    assert "## GPT-6.3 Astra" in text and "- Weights: closed" in text and "$8.00 in, $40.00 out" in text
    assert "Estimated published sample run:" in text and "Estimated full datasets run:" in text
    assert 'slug = "openai/gpt-6.3-astra"' in text and "confirmed = false" in text
    assert 'endpoint = "local"' in text  # Hugging Face only models go to the local endpoint


def test_free_tokenizers_queued_not_configured(run_watch):
    _, out = run_watch()
    queue = json.loads((out / "pending-token-tax.json").read_text())
    assert [e["name"] for e in queue] == ["glm-5.4", "yoruba-chat-8b"]
    assert queue[0]["line"] == '"glm-5.4" = "hf:zai-org/GLM-5.4"'


def test_one_source_down_still_reports_the_other(run_watch):
    def no_openrouter(url):
        if url == OPENROUTER_MODELS:
            raise OSError("down")
        return fake_get(url)
    found, _ = run_watch(no_openrouter)
    assert "hf:lab/Yoruba-Chat-8B" in found and not any(k.startswith("openrouter:") for k in found)
