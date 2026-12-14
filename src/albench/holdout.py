"""The private held-out split: which items are kept secret, decided by a private key so it cannot be worked out."""
import hashlib

HELD_OUT_PERCENT = 20
SPLITS = ("public", "heldout")


def is_held_out(task: str, item_id: str, salt: str) -> bool:
    """True for about one item in five; always False without a key."""
    digest = hashlib.sha256(f"{salt}:{task}:{item_id}".encode()).digest()
    return int.from_bytes(digest[:8], "big") % 100 < HELD_OUT_PERCENT


def split_records(task: str, records: list[dict], salt: str) -> dict[str, list[dict]]:
    """Records by split; empty without a key, so a public run scores every item once, as today."""
    if not salt:
        return {}
    hidden = [r for r in records if is_held_out(task, r["item_id"], salt)]
    shown = [r for r in records if not is_held_out(task, r["item_id"], salt)]
    return {"public": shown, "heldout": hidden}


def tag_split(rows: list[dict], split: str) -> list[dict]:
    """The same score rows under task "<task>:<split>", so the site's groups and overall never count them twice."""
    return [{**r, "task": f"{r['task']}:{split}"} for r in rows]


def untag_split(rows: list[dict], split: str) -> list[dict]:
    """Only the rows of one split, with their task names restored, ready for the normal aggregation."""
    suffix = f":{split}"
    return [{**r, "task": r["task"].removesuffix(suffix)} for r in rows if r["task"].endswith(suffix)]
