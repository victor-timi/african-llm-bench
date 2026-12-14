import subprocess

from albench import star




def _setup(monkeypatch, tmp_path, tty=True):
    monkeypatch.setenv("XDG_CONFIG_HOME", str(tmp_path))
    monkeypatch.delenv("CI", raising=False)
    monkeypatch.delenv(star.OPT_OUT_ENV, raising=False)
    monkeypatch.setattr(star.sys.stdout, "isatty", lambda: tty)


def test_asks_once_per_machine(monkeypatch, tmp_path, capsys):
    _setup(monkeypatch, tmp_path)
    star.maybe_ask()
    star.maybe_ask()
    out = capsys.readouterr().out
    assert out.count(star.REPO_URL) == 1
    assert (tmp_path / "albench" / "star-asked").exists()


def test_quiet_when_opted_out_in_ci_or_piped(monkeypatch, tmp_path, capsys):
    _setup(monkeypatch, tmp_path)
    monkeypatch.setenv(star.OPT_OUT_ENV, "1")
    star.maybe_ask()
    monkeypatch.delenv(star.OPT_OUT_ENV)
    monkeypatch.setenv("CI", "true")
    star.maybe_ask()
    monkeypatch.delenv("CI")
    monkeypatch.setattr(star.sys.stdout, "isatty", lambda: False)
    star.maybe_ask()
    assert capsys.readouterr().out == ""
    assert not (tmp_path / "albench" / "star-asked").exists()


def test_star_without_gh_prints_the_link(monkeypatch, capsys):
    monkeypatch.setattr(star.shutil, "which", lambda name: None)
    star.star()
    assert star.REPO_URL in capsys.readouterr().out


def test_star_with_gh_calls_the_api(monkeypatch, capsys):
    calls = []
    monkeypatch.setattr(star.shutil, "which", lambda name: "/usr/bin/gh")
    monkeypatch.setattr(star.subprocess, "run", lambda args, **k: calls.append(args) or subprocess.CompletedProcess(args, 0, "", ""))
    star.star()
    assert calls == [["/usr/bin/gh", "api", "-X", "PUT", f"user/starred/{star.REPO}", "--silent"]]
    assert "Starred" in capsys.readouterr().out


def test_star_reports_a_gh_failure(monkeypatch, capsys):
    monkeypatch.setattr(star.shutil, "which", lambda name: "/usr/bin/gh")
    monkeypatch.setattr(star.subprocess, "run", lambda args, **k: subprocess.CompletedProcess(args, 1, "", "HTTP 401: Bad credentials"))
    star.star()
    out = capsys.readouterr().out
    assert "HTTP 401" in out and "gh auth login" in out
