import io
import json
import urllib.request

import pytest

from albench.client import ChatClient, MissingKeyError, MockClient, parse_completion
from albench.config import Endpoint, Model

ENDPOINT = Endpoint("openrouter", "https://example.invalid/v1", "OPENROUTER_API_KEY")
LOCAL = Endpoint("local", "http://localhost:11434/v1", "LOCAL_API_KEY", api_key_optional=True)
MODEL = Model("paid", "openrouter", "vendor/model", 1.0, 2.0)
RESPONSE = {"choices": [{"message": {"role": "assistant", "content": "Answer: B"}}],
            "usage": {"prompt_tokens": 30, "completion_tokens": 3}}


def test_parse_completion_reads_text_and_usage():
    completion = parse_completion(RESPONSE)
    assert (completion.text, completion.input_tokens, completion.output_tokens) == ("Answer: B", 30, 3)


def test_parse_completion_reads_finish_reason_and_reasoning_tokens():
    data = {"choices": [{"message": {"content": None}, "finish_reason": "length"}],
            "usage": {"prompt_tokens": 30, "completion_tokens": 4096,
                      "completion_tokens_details": {"reasoning_tokens": 4000}}}
    completion = parse_completion(data)
    assert (completion.text, completion.finish_reason, completion.reasoning_tokens) == ("", "length", 4000)


def test_parse_completion_without_usage_details_reports_zero_reasoning():
    assert parse_completion(RESPONSE).reasoning_tokens == 0


def test_parse_completion_without_choices_fails():
    with pytest.raises(RuntimeError):
        parse_completion({"error": {"message": "bad model"}})


def test_remote_client_requires_the_key():
    with pytest.raises(MissingKeyError):
        ChatClient(ENDPOINT, MODEL)


def test_local_client_works_without_a_key():
    assert ChatClient(LOCAL, MODEL).key == ""


def _capture(monkeypatch) -> dict:
    sent = {}

    class FakeResponse(io.BytesIO):
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

    def fake_urlopen(request, timeout):
        sent["url"] = request.full_url
        sent["auth"] = request.get_header("Authorization")
        sent["body"] = json.loads(request.data)
        return FakeResponse(json.dumps(RESPONSE).encode())

    monkeypatch.setattr(urllib.request, "urlopen", fake_urlopen)
    return sent


def test_request_uses_openai_shape_and_bearer_key(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    sent = _capture(monkeypatch)
    completion = ChatClient(ENDPOINT, MODEL).complete([{"role": "user", "content": "hi"}], 16, 0.0)
    assert completion.text == "Answer: B"
    assert sent["url"] == "https://example.invalid/v1/chat/completions"
    assert sent["auth"] == "Bearer test-key"
    assert sent["body"] == {"model": "vendor/model", "messages": [{"role": "user", "content": "hi"}],
                            "max_tokens": 16, "temperature": 0.0}


def test_request_sends_the_model_reasoning_object(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    sent = _capture(monkeypatch)
    model = Model("thinker", "openrouter", "vendor/thinker", 1.0, 2.0, reasoning={"effort": "low"})
    ChatClient(ENDPOINT, model).complete([{"role": "user", "content": "hi"}], 4096, 0.0)
    assert sent["body"]["reasoning"] == {"effort": "low"} and sent["body"]["max_tokens"] == 4096


def test_mock_client_answers_by_prompt_type():
    mock = MockClient(Model("mock", "mock", "mock", 0, 0))
    ask = lambda text: mock.complete([{"role": "user", "content": text}], 16, 0.0).text
    assert ask("Q\nAnswer with the letter of the correct option (A, B or C) only.") == "Answer: B"
    assert ask("Ẹyin 16. Give your final answer as a number on the last line") == "The answer is 16."
    assert ask("Translate the following text from English to Yorùbá.\n\nHello") == "Hello"
    assert json.loads(ask("Rate the answer from 1"))["fluency"] == 3
    assert mock.calls == 4


def test_rate_limit_wait_uses_retry_after_then_the_reset_time_and_caps_it():
    from albench.client import RATE_LIMIT_MAX_WAIT_S, rate_limit_wait
    assert rate_limit_wait({"Retry-After": "12"}, 0) == 12.0
    assert rate_limit_wait({"X-RateLimit-Reset": "1000030000"}, 0, now=1_000_000.0) == 31.0
    assert rate_limit_wait({"X-RateLimit-Reset": "9999999999999"}, 0, now=0.0) == RATE_LIMIT_MAX_WAIT_S
    assert rate_limit_wait({}, 1) == 10.0


def test_a_read_timeout_is_retried_instead_of_failing_the_model(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    calls = {"n": 0}

    class Ok(io.BytesIO):
        status = 200
        def __enter__(self): return self
        def __exit__(self, *a): return False

    def flaky(*_a, **_k):
        calls["n"] += 1
        if calls["n"] == 1:
            raise TimeoutError("The read operation timed out")
        return Ok(json.dumps({"choices": [{"message": {"content": "ok"}}], "usage": {}}).encode())

    monkeypatch.setattr(urllib.request, "urlopen", flaky)
    client = ChatClient(ENDPOINT, MODEL, sleep=lambda _s: None)
    assert client.complete([{"role": "user", "content": "hi"}], 10, 0.0).text == "ok"
    assert calls["n"] == 2
