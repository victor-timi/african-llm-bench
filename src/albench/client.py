"""Chat clients: one for any OpenAI-compatible endpoint, one mock for tests and smoke runs."""
import json
import re
import time
import urllib.error
import urllib.request
from dataclasses import dataclass

from albench.config import Endpoint, Model
from albench.env import secret

RETRY_STATUS = {408, 429, 500, 502, 503, 504}
RATE_LIMIT_MAX_WAIT_S = 75.0


def rate_limit_wait(headers, attempt: int, now: float | None = None) -> float:
    """Seconds to wait after a 429: Retry-After, else the reset time OpenRouter sends (epoch ms), else a backoff."""
    now = time.time() if now is None else now
    try:
        if headers.get("Retry-After"):
            return min(float(headers["Retry-After"]), RATE_LIMIT_MAX_WAIT_S)
        if headers.get("X-RateLimit-Reset"):
            return min(max(float(headers["X-RateLimit-Reset"]) / 1000 - now, 1.0) + 1.0, RATE_LIMIT_MAX_WAIT_S)
    except (TypeError, ValueError):
        pass
    return min(5.0 * 2 ** attempt, RATE_LIMIT_MAX_WAIT_S)


@dataclass(frozen=True)
class Completion:
    text: str
    input_tokens: int
    output_tokens: int
    finish_reason: str = ""
    reasoning_tokens: int = 0


class MissingKeyError(RuntimeError):
    pass


class ChatClient:
    """Calls POST {base_url}/chat/completions with the OpenAI request shape."""

    def __init__(self, endpoint: Endpoint, model: Model, retries: int = 8, timeout: float | None = None, sleep=time.sleep):
        key = secret(endpoint.api_key_env)
        if not key and not endpoint.api_key_optional:
            raise MissingKeyError(f"{endpoint.api_key_env} is not set; add it to .env")
        self.endpoint = endpoint
        self.model = model
        self.key = key
        self.retries = retries
        self.sleep = sleep
        self.timeout = timeout if timeout is not None else endpoint.timeout_s

    def complete(self, messages: list[dict], max_tokens: int, temperature: float) -> Completion:
        body = json.dumps(chat_payload(self.model, messages, max_tokens, temperature)).encode()
        headers = {"Content-Type": "application/json"}
        if self.key:
            headers["Authorization"] = f"Bearer {self.key}"
        url = self.endpoint.base_url.rstrip("/") + "/chat/completions"
        data = self._post_with_retry(url, body, headers)
        return parse_completion(data)

    def _post_with_retry(self, url: str, body: bytes, headers: dict) -> dict:
        for attempt in range(self.retries + 1):
            request = urllib.request.Request(url, data=body, headers=headers, method="POST")
            try:
                with urllib.request.urlopen(request, timeout=self.timeout) as response:
                    return json.loads(response.read())
            except urllib.error.HTTPError as err:
                if err.code not in RETRY_STATUS or attempt == self.retries:
                    detail = err.read().decode(errors="replace")[:500]
                    raise RuntimeError(f"{self.model.name}: HTTP {err.code} from {url}: {detail}") from err
                if err.code == 429:
                    self.sleep(rate_limit_wait(err.headers, attempt))
                    continue
            except (urllib.error.URLError, TimeoutError, ConnectionError) as err:
                if attempt == self.retries:
                    reason = getattr(err, "reason", err)
                    raise RuntimeError(f"{self.model.name}: cannot reach {url}: {reason}") from err
            self.sleep(min(2 ** attempt, 30))
        raise AssertionError("unreachable")


def chat_payload(model: Model, messages: list[dict], max_tokens: int, temperature: float) -> dict:
    """The chat completions request body, shared by single calls and batches so both get the same answer."""
    payload = {"model": model.slug, "messages": messages, "max_tokens": max_tokens, "temperature": temperature}
    if model.reasoning:
        payload["reasoning"] = model.reasoning
    return payload


def parse_completion(data: dict) -> Completion:
    """Read the text, finish reason and token usage (thinking included) from an OpenAI-shaped response."""
    choices = data.get("choices") or []
    if not choices:
        raise RuntimeError(f"Response has no choices: {str(data)[:300]}")
    text = (choices[0].get("message") or {}).get("content") or ""
    usage = data.get("usage") or {}
    details = usage.get("completion_tokens_details") or {}
    return Completion(
        text,
        int(usage.get("prompt_tokens") or 0),
        int(usage.get("completion_tokens") or 0),
        str(choices[0].get("finish_reason") or ""),
        int(details.get("reasoning_tokens") or 0),
    )


class MockClient:
    """Deterministic offline answers shaped like a real model's, for tests and smoke runs."""

    def __init__(self, model: Model):
        self.model = model
        self.calls = 0

    def complete(self, messages: list[dict], max_tokens: int, temperature: float) -> Completion:
        self.calls += 1
        prompt = messages[-1]["content"]
        text = _mock_answer(prompt)
        return Completion(text, len(prompt) // 4, len(text) // 4, "stop")


def _mock_answer(prompt: str) -> str:
    if "Rate the answer" in prompt:
        return '{"fluency": 3, "correctness": 3, "naturalness": 3, "comment": "mock judge"}'
    if "final answer as a number" in prompt:
        numbers = re.findall(r"\d+", prompt)
        return f"The answer is {numbers[0] if numbers else 0}."
    if "named entities" in prompt:
        return '{"PER": [], "ORG": [], "LOC": [], "DATE": []}'
    if "Answer with the letter" in prompt:
        return "Answer: B"
    if "Translate" in prompt:
        return prompt.rsplit("\n", 1)[-1]
    return "Mock answer. John 3:16 says God loved the world."


def make_client(model: Model, endpoints: dict[str, Endpoint]):
    if model.endpoint == "mock":
        return MockClient(model)
    return ChatClient(endpoints[model.endpoint], model)
