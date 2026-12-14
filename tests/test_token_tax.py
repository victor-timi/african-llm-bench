import json

import pytest

from albench.client import Completion
from albench.config import Model
from albench.site.token_tax import export, export_examples, export_pieces
from albench.tokentax.counters import CounterUnavailable, parse_source
from albench.tokentax.measure import count_all, tax
from albench.tokentax.paid import estimate, paid_counter, refused
from albench.tokentax.run import free_counts, save
from albench.tokentax.sample import example_index

SENTENCES = {"en": ["a b", "c d e"], "yo": ["a b c d", "e f g h i j"]}
MODEL = Model(name="m", endpoint="openrouter", slug="x/m", input_per_million=2.0, output_per_million=4.0, label="M")


@pytest.fixture(autouse=True)
def offline_pieces(monkeypatch):
    monkeypatch.setattr("albench.tokentax.run.hf_pieces", lambda source: str.split)


def words(text: str) -> int:
    return len(text.split())


def test_tax_is_total_tokens_over_english_for_the_same_sentences():
    result = tax(count_all(words, SENTENCES), MODEL.input_per_million)
    assert result["en"] == {"tokens_per_sentence": 2.5, "ratio": 1.0, "usd_per_1k": 0.005}
    assert result["yo"]["tokens_per_sentence"] == 5.0
    assert result["yo"]["ratio"] == 2.0
    assert result["yo"]["usd_per_1k"] == 0.01


def test_parse_source_defaults_to_tokenizer_json_and_rejects_others():
    assert parse_source("hf:org/repo") == ("org/repo", "tokenizer.json")
    assert parse_source("hf:org/repo:sub/tok.json") == ("org/repo", "sub/tok.json")
    with pytest.raises(ValueError):
        parse_source("tiktoken:o200k")


class FakeClient:
    """Prompt tokens are the words plus a fixed chat wrapper of 7."""
    def __init__(self):
        self.calls = 0

    def complete(self, messages, max_tokens, temperature):
        self.calls += 1
        assert max_tokens == 1
        return Completion("x", words(messages[0]["content"]) + 7, 1)


class RefusingClient(FakeClient):
    """Refuses any sentence containing "blocked", the way a provider's content filter does."""
    def complete(self, messages, max_tokens, temperature):
        if "blocked" in messages[0]["content"]:
            raise RuntimeError("Response has no choices: {'error': {'metadata': {'error_type': 'content_policy_violation'}}}")
        return super().complete(messages, max_tokens, temperature)


def test_a_refused_sentence_is_counted_with_the_fallback_and_recorded(tmp_path):
    count = paid_counter(RefusingClient(), 0.0, "m", tmp_path, fallback=lambda text: 99)
    assert count("a b") == 2
    assert count("a blocked one") == 99
    assert len(refused("m", tmp_path)) == 1


def test_a_refusal_without_a_fallback_still_stops_the_run(tmp_path):
    with pytest.raises(RuntimeError):
        paid_counter(RefusingClient(), 0.0, "m", tmp_path)("blocked")


def test_paid_counter_removes_the_chat_wrapper(tmp_path):
    client = FakeClient()
    count = paid_counter(client, 0.0, "m", tmp_path)
    assert count("a b c") == 3
    assert client.calls == 2


def test_paid_counter_resumes_from_saved_counts(tmp_path):
    paid_counter(FakeClient(), 0.0, "m", tmp_path)("a b c")
    client = FakeClient()
    assert paid_counter(client, 0.0, "m", tmp_path)("a b c") == 3
    assert client.calls == 0


def test_estimate_counts_one_call_per_sentence_plus_the_probe(cfg, tmp_path):
    calls, tokens, usd = estimate(cfg, MODEL, SENTENCES, overhead=0, cache=tmp_path)
    assert calls == 5
    assert tokens > 0 and usd == pytest.approx((tokens * 2.0 + calls * 4.0) / 1_000_000)


def test_estimate_prices_only_sentences_not_yet_counted(cfg, tmp_path):
    texts = [t for group in SENTENCES.values() for t in group]
    count = paid_counter(FakeClient(), 0.0, MODEL.name, tmp_path)
    count(texts[0])
    assert estimate(cfg, MODEL, SENTENCES, overhead=0, cache=tmp_path)[0] == 4
    for t in texts:
        count(t)
    assert estimate(cfg, MODEL, SENTENCES, overhead=0, cache=tmp_path) == (0, 0, 0.0)


def test_unlisted_models_go_to_the_paid_counter_and_missing_library_is_pending(monkeypatch):
    def unavailable(source):
        raise CounterUnavailable("the tokenizers library is not installed")
    monkeypatch.setattr("albench.tokentax.run.hf_counter", unavailable)
    other = Model(name="n", endpoint="openrouter", slug="x/n", input_per_million=1.0, output_per_million=1.0)
    rows, left = free_counts([MODEL, other], SENTENCES, {"m": "hf:org/m"})
    assert left == [other]
    assert rows[0]["status"] == "pending" and "not installed" in rows[0]["note"]


def test_save_keeps_measured_rows_and_export_writes_site_data(tmp_path, monkeypatch):
    monkeypatch.setattr("albench.tokentax.run.hf_counter", lambda source: words)
    rows, _ = free_counts([MODEL], SENTENCES, {"m": "hf:org/m"})
    summary = save(rows, tmp_path)
    save([{**rows[0], "status": "pending", "languages": None}], tmp_path)
    kept = json.loads(summary.read_text(encoding="utf-8"))
    assert kept[0]["status"] == "measured"
    site = json.loads(export(summary, tmp_path / "site.json").read_text(encoding="utf-8"))
    assert site["baseline"] == "en" and site["models"][0]["languages"]["yo"]["ratio"] == 2.0


def test_example_is_an_everyday_length_sentence_with_counts_per_language(tmp_path, monkeypatch):
    long = {"en": ["short", "x" * 120], "yo": ["a", "b c d"]}
    assert example_index(long) == 1
    monkeypatch.setattr("albench.tokentax.run.hf_counter", lambda source: words)
    rows, _ = free_counts([MODEL], SENTENCES, {"m": "hf:org/m"})
    assert rows[0]["example_tokens"] == {"en": 2, "yo": 4}
    site = json.loads(export(save(rows, tmp_path), tmp_path / "site.json", example={"en": "a b", "yo": "a b c d"}).read_text(encoding="utf-8"))
    assert site["example"]["yo"] == "a b c d" and site["models"][0]["example_tokens"]["yo"] == 4


def test_examples_export_holds_every_sentence_and_pieces_go_to_one_file_per_model(tmp_path, monkeypatch):
    sentences = {"en": ["x" * 70, "y" * 70], "yo": ["a b", "c d e"]}
    monkeypatch.setattr("albench.tokentax.run.hf_counter", lambda source: words)
    rows, _ = free_counts([MODEL], sentences, {"m": "hf:org/m"})
    summary = save(rows, tmp_path)
    assert "pieces" not in json.loads(summary.read_text(encoding="utf-8"))[0]
    site = json.loads(export_examples(summary, sentences, tmp_path / "ex.json").read_text(encoding="utf-8"))
    assert site["sentences"]["yo"] == ["a b", "c d e"] and site["models"][0]["counts"]["yo"] == [2, 3]
    cut = json.loads((export_pieces(rows, tmp_path / "pieces") / "m.json").read_text(encoding="utf-8"))
    assert cut["yo"][1] == ["c", "d", "e"]
