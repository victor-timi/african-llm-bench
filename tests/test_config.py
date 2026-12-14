from pathlib import Path

import pytest

from albench.config import load_config, parse_config


def test_repository_config_loads_with_known_endpoints():
    cfg = load_config(Path(__file__).parents[1] / "config" / "bench.toml")
    assert cfg.judge.name
    assert {m.endpoint for m in cfg.models} <= set(cfg.endpoints)
    assert all(m.slug for m in cfg.models)


def test_unknown_endpoint_is_rejected():
    raw = {"endpoints": {}, "judge": {"name": "j", "endpoint": "nowhere", "slug": "x"}, "models": []}
    with pytest.raises(ValueError, match="unknown endpoint"):
        parse_config(raw)


def test_model_lookup(cfg):
    assert cfg.model("paid").slug == "p/p"
    assert cfg.model("judge").slug == "j/j"
    with pytest.raises(ValueError):
        cfg.model("missing")


def _raw(run: dict, judge_extra: dict | None = None) -> dict:
    judge = {"name": "j", "endpoint": "openrouter", "slug": "j/j", **(judge_extra or {})}
    return {"endpoints": {"openrouter": {"base_url": "https://example.invalid", "api_key_env": "K"}},
            "run": run, "judge": judge, "models": [{"name": "m", "endpoint": "openrouter", "slug": "m/m"}]}


def test_models_inherit_the_run_reasoning_unless_they_set_their_own():
    cfg = parse_config(_raw({"reasoning": {"effort": "low"}}, {"reasoning": {"enabled": False}}))
    assert cfg.model("m").reasoning == {"effort": "low"}
    assert cfg.judge.reasoning == {"enabled": False}


def test_max_tokens_by_task_falls_back_to_default():
    cfg = parse_config(_raw({"max_tokens": {"default": 4096, "afrimgsm": 8192}}))
    assert cfg.max_tokens_for("afrimgsm") == 8192 and cfg.max_tokens_for("belebele") == 4096
    assert parse_config(_raw({"max_tokens": 300})).max_tokens_for("writing") == 300


def test_repository_config_gives_room_for_thinking():
    cfg = load_config(Path(__file__).parents[1] / "config" / "bench.toml")
    assert cfg.max_tokens_for("afrimgsm") > cfg.max_tokens_for("afrimmlu") >= 4096
    assert all(m.reasoning or m.endpoint in ("local", "nllb") for m in cfg.models)


def test_seed_and_holdout_key_come_from_the_private_env(monkeypatch):
    monkeypatch.setenv("ALBENCH_SAMPLE_SEED", "42")
    monkeypatch.setenv("ALBENCH_HOLDOUT_SALT", "key")
    cfg = parse_config(_raw({}))
    assert cfg.sample_seed == 42 and cfg.holdout_salt == "key"


def test_without_the_env_the_seed_is_zero_and_there_is_no_split(monkeypatch):
    monkeypatch.delenv("ALBENCH_SAMPLE_SEED", raising=False)
    monkeypatch.delenv("ALBENCH_HOLDOUT_SALT", raising=False)
    cfg = parse_config(_raw({}))
    assert cfg.sample_seed == 0 and cfg.holdout_salt == ""
