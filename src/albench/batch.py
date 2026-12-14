"""OpenRouter's Batch API: send many requests at once at about half price and collect the answers later."""
import json
import time
import urllib.error
import urllib.request
from collections.abc import Callable

from albench.config import Endpoint
from albench.env import secret

FINAL = {"completed", "failed", "expired", "cancelled"}
WAIT_STATUS = {409, 429, 503}

Transport = Callable[[str, str, dict | None], tuple[int, dict]]


class BatchError(RuntimeError):
    """A batch could not be submitted or did not finish."""


def urllib_transport(key: str) -> Transport:
    def send(method: str, url: str, body: dict | None) -> tuple[int, dict]:
        data = json.dumps(body).encode() if body is not None else None
        headers = {"Authorization": f"Bearer {key}", "Content-Type": "application/json"}
        request = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(request, timeout=120) as response:
                return response.status, json.loads(response.read() or b"{}")
        except urllib.error.HTTPError as err:
            detail = err.read().decode(errors="replace")[:500]
            return err.code, {"error": {"message": detail}}
        except (TimeoutError, urllib.error.URLError, OSError) as err:
            return 599, {"error": {"message": f"network: {err}"}}

    return send


class BatchApi:
    """Submit one model's requests, wait for the batch to finish, and read every result row."""

    def __init__(self, endpoint: Endpoint, transport: Transport | None = None,
                 poll_seconds: float = 60, sleep: Callable[[float], None] = time.sleep):
        key = secret(endpoint.api_key_env)
        if transport is None and not key:
            raise BatchError(f"{endpoint.api_key_env} is not set; add it to .env")
        self.base = endpoint.base_url.rstrip("/")
        self.send = transport or urllib_transport(key)
        self.poll_seconds = poll_seconds
        self.sleep = sleep

    def submit(self, slug: str, requests: list[dict]) -> str:
        # The fields before `requests` must come first; OpenRouter rejects the body otherwise.
        body = {"endpoint": "/v1/chat/completions", "model": slug, "completion_window": "24h", "requests": requests}
        status, data = self.send("POST", f"{self.base}/batches", body)
        if status not in (200, 201, 202) or "id" not in data:
            raise BatchError(f"{slug}: batch submit returned HTTP {status}: {data.get('error', data)}")
        return str(data["id"])

    def wait(self, batch_id: str, log: Callable[[str], None]) -> dict:
        while True:
            status, data = self.send("GET", f"{self.base}/batches/{batch_id}", None)
            if status == 200 and data.get("status") in FINAL:
                return data
            if status not in (200, *WAIT_STATUS):
                raise BatchError(f"batch {batch_id}: HTTP {status}: {data.get('error', data)}")
            counts = data.get("request_counts") or {}
            log(f"batch {batch_id}: {data.get('status', 'waiting')} {counts.get('completed', 0)}/{counts.get('total', '?')}")
            self.sleep(self.poll_seconds)

    def results(self, batch_id: str) -> list[dict]:
        rows, cursor = [], None
        while True:
            query = "?limit=500" + (f"&cursor={cursor}" if cursor else "")
            status, data = self.send("GET", f"{self.base}/batches/{batch_id}/results{query}", None)
            if status in WAIT_STATUS:
                self.sleep(10)
                continue
            if status != 200:
                raise BatchError(f"batch {batch_id} results: HTTP {status}: {data.get('error', data)}")
            rows += data.get("data") or []
            cursor = data.get("next_cursor")
            if not (data.get("has_more") and cursor):
                return rows
