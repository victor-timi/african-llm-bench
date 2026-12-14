from albench.cache import ResponseCache, prompt_hash
from albench.client import Completion

MESSAGES = [{"role": "user", "content": "Kí ni orúkọ rẹ?"}]


def test_miss_then_hit_round_trips_the_completion(tmp_path):
    cache = ResponseCache(tmp_path)
    key = prompt_hash("p/p", MESSAGES, 64, 0.0)
    assert cache.get("paid", "writing", "yo", "faith-01", key) is None
    cache.put("paid", "writing", "yo", "faith-01", key, Completion("Orúkọ mi ni Adé.", 12, 7))
    assert cache.get("paid", "writing", "yo", "faith-01", key) == Completion("Orúkọ mi ni Adé.", 12, 7)


def test_changed_prompt_or_slug_is_a_miss(tmp_path):
    cache = ResponseCache(tmp_path)
    key = prompt_hash("p/p", MESSAGES, 64, 0.0)
    cache.put("paid", "writing", "yo", "faith-01", key, Completion("x", 1, 1))
    assert cache.get("paid", "writing", "yo", "faith-01", prompt_hash("p/q", MESSAGES, 64, 0.0)) is None
    other = [{"role": "user", "content": "different"}]
    assert cache.get("paid", "writing", "yo", "faith-01", prompt_hash("p/p", other, 64, 0.0)) is None


def test_entries_are_separate_per_model_and_item(tmp_path):
    cache = ResponseCache(tmp_path)
    key = prompt_hash("p/p", MESSAGES, 64, 0.0)
    cache.put("a", "writing", "yo", "1", key, Completion("from a", 1, 1))
    assert cache.get("b", "writing", "yo", "1", key) is None
    assert cache.get("a", "writing", "yo", "2", key) is None


def test_unsafe_names_stay_inside_the_cache_dir(tmp_path):
    cache = ResponseCache(tmp_path)
    path = cache.path("../evil/model", "task", "yo", "../../x")
    assert tmp_path in path.resolve().parents


def test_finish_reason_and_reasoning_tokens_round_trip(tmp_path):
    cache = ResponseCache(tmp_path)
    key = prompt_hash("p/p", MESSAGES, 64, 0.0)
    cache.put("paid", "afrimmlu", "yo", "0001", key, Completion("", 5, 64, "length", 60))
    assert cache.get("paid", "afrimmlu", "yo", "0001", key) == Completion("", 5, 64, "length", 60)


def test_changed_reasoning_setting_is_a_miss():
    assert prompt_hash("p/p", MESSAGES, 64, 0.0) == prompt_hash("p/p", MESSAGES, 64, 0.0, {})
    assert prompt_hash("p/p", MESSAGES, 64, 0.0, {"effort": "low"}) != prompt_hash("p/p", MESSAGES, 64, 0.0, {"enabled": False})
