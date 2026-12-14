import pytest

from albench import cli


def test_run_without_confirm_prints_estimate_and_stops(monkeypatch, capsys):
    called = []
    monkeypatch.setattr(cli.commands, "run", lambda *a, **k: called.append(a))
    with pytest.raises(SystemExit, match="Dry run only"):
        cli.main(["run", "--models", "n-atlas", "--tasks", "afrimmlu", "--limit", "1"])
    assert "cost USD" in capsys.readouterr().out
    assert called == []


def test_run_with_allowed_models_still_needs_confirm(monkeypatch):
    called = []
    monkeypatch.setattr(cli.commands, "run", lambda *a, **k: called.append(a))
    with pytest.raises(SystemExit, match="Dry run only"):
        cli.main(["run", "--models", "deepseek-v4-flash", "--tasks", "afrimmlu", "--limit", "1", "--allow-unconfirmed"])
    assert called == []
