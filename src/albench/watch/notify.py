"""A macOS notification through osascript; does nothing on other systems or in CI."""
import os
import subprocess
import sys

SCRIPT = ["-e", "on run argv", "-e", "display notification (item 1 of argv) with title (item 2 of argv)", "-e", "end run"]


def notify_mac(title: str, message: str) -> bool:
    if sys.platform != "darwin" or os.environ.get("CI"):
        return False
    result = subprocess.run(["osascript", *SCRIPT, message, title], check=False, capture_output=True)
    return result.returncode == 0
