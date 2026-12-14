import json
import urllib.request

import pytest

from albench.config import parse_config


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    """No test may reach the network or read real credentials or the private sample settings."""
    for key in ("OPENROUTER_API_KEY", "HF_TOKEN", "LOCAL_API_KEY", "ALBENCH_SAMPLE_SEED", "ALBENCH_HOLDOUT_SALT"):
        monkeypatch.delenv(key, raising=False)

    def blocked(*args, **kwargs):
        raise AssertionError("tests must not open network connections")

    monkeypatch.setattr(urllib.request, "urlopen", blocked)


@pytest.fixture
def cfg():
    return parse_config({
        "endpoints": {"openrouter": {"base_url": "https://example.invalid/v1", "api_key_env": "OPENROUTER_API_KEY"}},
        "run": {
            "max_tokens": 64,
            "chars_per_token": {"yo": 2.0, "en": 4.0},
            "expected_output_tokens": {"afrimmlu": 10, "writing": 100, "judge": 20},
            "fallback_items": {"afrimmlu": 500, "writing": 50},
        },
        "judge": {"name": "judge", "endpoint": "openrouter", "slug": "j/j", "input_per_million": 1.0, "output_per_million": 2.0},
        "models": [
            {"name": "paid", "endpoint": "openrouter", "slug": "p/p", "input_per_million": 2.0, "output_per_million": 10.0},
        ],
    })


@pytest.fixture
def data_root(tmp_path):
    """A tiny copy of the dataset layout with real field names, Yoruba only."""
    root = tmp_path / "raw"
    mmlu = root / "afrimmlu" / "yor"
    mmlu.mkdir(parents=True)
    (mmlu / "test.tsv").write_text(
        "question\tchoices\tanswer\tsubject\n"
        "Kínni iyì p nínú 24 = 2p?\t['p = 4', 'p = 8', 'p = 12', 'p = 24']\tC\telementary_mathematics\n"
        "Ìbéèrè kejì?\t\"['a', 'b \"\"c\"\"', 'd', 'e']\"\tB\tlogic\n",
        encoding="utf-8",
    )
    xnli = root / "afrixnli" / "yor"
    xnli.mkdir(parents=True)
    (xnli / "test.tsv").write_text("premise\thypothesis\tlabel\nÓ dáa.\tMi ò tíì lọ.\t2\n", encoding="utf-8")
    mgsm = root / "afrimgsm" / "yor"
    mgsm.mkdir(parents=True)
    (mgsm / "test.tsv").write_text(
        "question\tanswer\tanswer_number\tequation_solution\nẸyin 16 ni, ó jẹ 3.\t\t13\t\n", encoding="utf-8"
    )
    bele = root / "belebele"
    bele.mkdir(parents=True)
    row = {"flores_passage": "Ọ̀rọ̀ kan.", "question": "Kí ni?", "mc_answer1": "a", "mc_answer2": "b",
           "mc_answer3": "c", "mc_answer4": "d", "correct_answer_num": "2"}
    (bele / "yor_Latn.jsonl").write_text(json.dumps(row, ensure_ascii=False) + "\n", encoding="utf-8")
    flores = root / "flores"
    flores.mkdir(parents=True)
    (flores / "eng_Latn.jsonl").write_text(json.dumps({"id": 1, "text": "Good morning."}) + "\n", encoding="utf-8")
    (flores / "yor_Latn.jsonl").write_text(json.dumps({"id": 1, "text": "Ẹ káàárọ̀."}, ensure_ascii=False) + "\n", encoding="utf-8")
    write_masakhane(root, "yor")
    return root


def write_masakhane(root, code):
    """MasakhaNEWS, AfriSenti and MasakhaNER 2.0 files in their real layouts and field names."""
    news = root / "masakhanews" / code
    news.mkdir(parents=True)
    (news / "labels.txt").write_text("business\nhealth\npolitics\nsports\n", encoding="utf-8")
    (news / "test.tsv").write_text(
        "category\theadline\ttext\turl\n"
        "sports\tSuper Eagles win\t\"Di team play well, \"\"na win\"\".\"\thttps://example.invalid/1\n"
        "health\tMalaria drug\tClinic don get new drug.\thttps://example.invalid/2\n",
        encoding="utf-8",
    )
    senti = root / "afrisenti" / code
    senti.mkdir(parents=True)
    (senti / "test.tsv").write_text("tweet\tlabel\nI dey happy well well\tpositive\nWahala no dey finish\tnegative\n",
                                    encoding="utf-8")
    ner = root / "masakhaner" / code
    ner.mkdir(parents=True)
    (ner / "test.txt").write_text(
        "Tinubu B-PER\nvisit O\nLagos B-LOC\nState I-LOC\non O\nMonday B-DATE\n\n"
        "E O\ndey O\nrain O\n\n",
        encoding="utf-8",
    )


@pytest.fixture
def writing_root(tmp_path):
    root = tmp_path / "writing"
    (root / "translations").mkdir(parents=True)
    questions = [
        {"id": "faith-01", "category": "faith_values", "en": "How can I keep my faith strong?"},
        {"id": "health-01", "category": "health", "en": "How can we make our drinking water safe?"},
    ]
    (root / "questions.jsonl").write_text("".join(json.dumps(q) + "\n" for q in questions), encoding="utf-8")
    translations = [
        {"id": "faith-01", "text": "Báwo ni mo ṣe lè mú ìgbàgbọ́ mi lágbára?", "translator": "t1", "reviewed": True},
        {"id": "health-01", "text": None, "translator": None, "reviewed": False},
    ]
    (root / "translations" / "yo.jsonl").write_text(
        "".join(json.dumps(t, ensure_ascii=False) + "\n" for t in translations), encoding="utf-8"
    )
    return root
