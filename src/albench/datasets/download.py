"""Fetches dataset files from the Hugging Face Hub into data/raw."""
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path

from albench.env import secret
from albench.languages import LANGUAGES

HF = "https://huggingface.co/datasets"
RAW_DIR = Path("data/raw")
NER_URL = "https://github.com/masakhane-io/masakhane-ner/raw/main/MasakhaNER2.0/data"


@dataclass(frozen=True)
class RemoteFile:
    url: str
    dest: Path
    gated: bool = False


def irokobench_files(root: Path = RAW_DIR) -> list[RemoteFile]:
    files = []
    for name in ("afrimmlu", "afrixnli", "afrimgsm"):
        for lang in LANGUAGES.values():
            if lang.irokobench:
                url = f"{HF}/masakhane/{name}/resolve/main/data/{lang.irokobench}/test.tsv"
                files.append(RemoteFile(url, root / name / lang.irokobench / "test.tsv"))
    return files


def belebele_files(root: Path = RAW_DIR) -> list[RemoteFile]:
    codes = [lang.belebele for lang in LANGUAGES.values() if lang.belebele] + ["eng_Latn"]
    return [
        RemoteFile(f"{HF}/facebook/belebele/resolve/main/data/{code}.jsonl", root / "belebele" / f"{code}.jsonl")
        for code in codes
    ]


def flores_files(root: Path = RAW_DIR) -> list[RemoteFile]:
    codes = [lang.flores for lang in LANGUAGES.values() if lang.flores] + ["eng_Latn"]
    return [
        RemoteFile(
            f"{HF}/openlanguagedata/flores_plus/resolve/main/devtest/{code}.jsonl",
            root / "flores" / f"{code}.jsonl",
            gated=True,
        )
        for code in codes
    ]


def masakhane_files(root: Path = RAW_DIR) -> list[RemoteFile]:
    """MasakhaNEWS and AfriSenti test splits from the Hub, and MasakhaNER 2.0 from the
    GitHub folder its Hub loading script (masakhane/masakhaner2) reads."""
    files = []
    for lang in [lang.masakhane for lang in LANGUAGES.values() if lang.masakhane]:
        for name in ("test.tsv", "labels.txt"):
            files.append(RemoteFile(f"{HF}/masakhane/masakhanews/resolve/main/data/{lang}/{name}",
                                    root / "masakhanews" / lang / name))
        files.append(RemoteFile(f"{HF}/masakhane/afrisenti/resolve/main/data/{lang}/test.tsv",
                                root / "afrisenti" / lang / "test.tsv"))
        files.append(RemoteFile(f"{NER_URL}/{lang}/test.txt", root / "masakhaner" / lang / "test.txt"))
    return files


def _get(url: str, headers: dict, attempts: int = 3) -> bytes:
    for attempt in range(attempts):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=120) as response:
                return response.read()
        except urllib.error.HTTPError:
            raise
        except (urllib.error.URLError, TimeoutError):
            if attempt == attempts - 1:
                raise
            time.sleep(2 ** attempt)
    raise AssertionError("unreachable")


def fetch(remote: RemoteFile, token: str = "") -> bool:
    """Download one file unless it is already present. Returns True when the file exists afterwards."""
    if remote.dest.exists():
        return True
    headers = {"User-Agent": "african-llm-bench"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    try:
        content = _get(remote.url, headers)
    except urllib.error.HTTPError as err:
        if err.code in (401, 403) and remote.gated:
            return False
        raise
    remote.dest.parent.mkdir(parents=True, exist_ok=True)
    remote.dest.write_bytes(content)
    return True


def download_all(root: Path = RAW_DIR) -> list[str]:
    """Fetch every dataset file. Returns messages about files that could not be fetched."""
    token = secret("HF_TOKEN")
    problems = []
    for remote in irokobench_files(root) + belebele_files(root) + masakhane_files(root):
        fetch(remote)
    for remote in flores_files(root):
        if remote.dest.exists():
            continue
        if not token or not fetch(remote, token):
            problems.append(f"FLORES+ is gated: accept its terms on Hugging Face and set HF_TOKEN ({remote.dest.name})")
            break
    return problems
