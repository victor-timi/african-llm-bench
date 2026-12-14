from albench.config import Model
from albench.tokentax.extra import extra_models, with_extras

TOML = '''
[[models]]
name = "new-open"
label = "New Open"
org = "Lab"
input_per_million = 0.2
tokenizer = "hf:lab/new-open"

[[models]]
name = "on-bench"
label = "On Bench"
org = "Lab"
tokenizer = "hf:lab/on-bench"
'''


def _bench(name: str) -> Model:
    return Model(name=name, endpoint="openrouter", slug=f"lab/{name}", input_per_million=1.0, output_per_million=2.0)


def test_extra_models_read_as_open_tokenizer_only(tmp_path):
    path = tmp_path / "extra.toml"
    path.write_text(TOML, encoding="utf-8")
    models, sources = extra_models(path)
    assert [m.name for m in models] == ["new-open", "on-bench"]
    assert all(m.open_weights and m.endpoint == "tokenizer-only" for m in models)
    assert models[1].input_per_million == 0.0
    assert sources["new-open"] == "hf:lab/new-open"


def test_with_extras_skips_bench_models_and_always_has_a_source(tmp_path):
    path = tmp_path / "extra.toml"
    path.write_text(TOML, encoding="utf-8")
    models, sources = with_extras([_bench("on-bench")], {}, path)
    assert [m.name for m in models] == ["on-bench", "new-open"]
    assert "on-bench" not in sources and sources["new-open"] == "hf:lab/new-open"


def test_missing_file_adds_nothing(tmp_path):
    models, sources = with_extras([_bench("a")], {"a": "hf:x/a"}, tmp_path / "none.toml")
    assert [m.name for m in models] == ["a"] and sources == {"a": "hf:x/a"}
