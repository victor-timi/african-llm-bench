"""Asking for a GitHub star: one line after the first successful run, and `albench star` to star with the user's own gh login."""
import shutil
import subprocess
import sys
from pathlib import Path

from albench.env import private_setting

REPO = "victor-timi/african-llm-bench"
REPO_URL = f"https://github.com/{REPO}"
OPT_OUT_ENV = "ALBENCH_NO_STAR"


def _marker() -> Path:
    base = private_setting("XDG_CONFIG_HOME")
    return (Path(base) if base else Path.home() / ".config") / "albench" / "star-asked"


def _quiet() -> bool:
    """No ask when the user opted out, in CI, or when output is not a terminal (piped or scripted)."""
    return bool(private_setting(OPT_OUT_ENV) or private_setting("CI")) or not sys.stdout.isatty()


def maybe_ask() -> None:
    """Print the star request once per machine, then remember that it was shown."""
    marker = _marker()
    if _quiet() or marker.exists():
        return
    print(f"\nFound this useful? Star it so others can find it: {REPO_URL}  (or run: albench star)")
    print(f"This shows once. Set {OPT_OUT_ENV}=1 to hide it on other machines.")
    try:
        marker.parent.mkdir(parents=True, exist_ok=True)
        marker.touch()
    except OSError as err:
        print(f"could not save that the star note was shown ({err}); set {OPT_OUT_ENV}=1 to hide it")


def star() -> None:
    """Star the repo with the GitHub CLI's own login; without gh, print the link."""
    gh = shutil.which("gh")
    if not gh:
        print(f"Open {REPO_URL} and press Star. (Install the GitHub CLI to star from here: https://cli.github.com)")
        return
    done = subprocess.run([gh, "api", "-X", "PUT", f"user/starred/{REPO}", "--silent"], capture_output=True, text=True, timeout=30)
    if done.returncode == 0:
        print(f"Starred {REPO}. Thank you.")
        return
    reason = (done.stderr or done.stdout).strip().splitlines()[-1:] or ["unknown error"]
    print(f"Could not star with gh ({reason[0]}). Run `gh auth login`, or open {REPO_URL} and press Star.")
