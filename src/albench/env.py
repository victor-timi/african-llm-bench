"""The one place that reads the environment: .env loading, credentials and private settings by name."""
import os
from pathlib import Path


def load_dotenv(path: Path = Path(".env")) -> None:
    """Set variables from the env file without overriding ones already set."""
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


def secret(name: str) -> str:
    """Return a credential by name, or an empty string when it is not set."""
    return os.environ.get(name, "")


def private_setting(name: str) -> str:
    """Return a private, non-secret setting (such as the spending cap), or an empty string when it is not set."""
    return os.environ.get(name, "")
