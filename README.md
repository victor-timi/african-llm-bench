# African LLM Bench

An open, rerunnable benchmark of how well large language models handle five African languages: Yorùbá (`yo`), Igbo (`ig`), Hausa (`ha`), Nigerian Pidgin (`pcm`) and Kiswahili (`sw`). It is built for open-weight models reached through any OpenAI-compatible API (OpenRouter by default, or a local server such as Ollama or LM Studio), with a closed model included for comparison.

Every response is cached on disk, so a rerun never pays for the same answer twice, and `albench estimate` prints the expected cost before anything is sent.

## What it measures

| Layer | What | Data | Score |
|---|---|---|---|
| 1. Knowledge and reasoning | Multiple choice knowledge, inference, reading comprehension, and grade school maths | AfriMMLU, AfriXNLI, AfriMGSM (IrokoBench), Belebele | Accuracy. The chosen letter is parsed from the reply; maths needs an exact numeric match |
| 1b. Language understanding | News topic, tweet sentiment, and named entities (people, organisations, places, dates) | MasakhaNEWS, AfriSenti, MasakhaNER 2.0 | Accuracy for topic and sentiment; entity-level micro F1 for named entities |
| 2. Translation | English to each language and back | FLORES+ devtest | chrF++ (sacrebleu), per direction |
| 3. Writing checks | 50 everyday questions answered in the target language: health, money and small business, farming, school, family, work, government services, phones and technology, and 6 on faith and values | `data/writing/` (private) | Answered in the requested language, Yorùbá tone-mark ratio; on the faith questions, impossible Bible citations and quotations needing review |
| 4. AI judge | The same answers, rated by a judge model | Layer 3 answers | Fluency, correctness, naturalness, 1 to 5 |
| 5. Human rating | The same answers, rated blind by native speakers | Layer 3 answers | 1 to 5, averaged per model and language |

### Coverage by language

| Language | Layer 1 (IrokoBench, Belebele) | Layer 1b (MasakhaNEWS, AfriSenti, MasakhaNER 2.0) | Layer 2 (FLORES+) | Layers 3 to 5 |
|---|---|---|---|---|
| Yorùbá | yes | yes | yes | yes |
| Igbo | yes | yes | yes | yes |
| Hausa | yes | yes | yes | yes |
| Kiswahili | yes | yes | yes | yes |
| Nigerian Pidgin | no (not in IrokoBench or Belebele) | yes | no (not in FLORES+) | yes |

Nigerian Pidgin is measured on news topic classification (305 BBC Pidgin articles), tweet sentiment (4,154 tweets), named entities (1,613 sentences), and the writing, judge and human layers. It has no knowledge, maths or translation data in the open datasets used here.

Test split sizes per language:

| Task | yo | ig | ha | pcm | sw |
|---|---|---|---|---|---|
| MasakhaNEWS articles | 411 | 390 | 637 | 305 | 476 |
| AfriSenti tweets | 4,515 | 3,682 | 5,303 | 4,154 | 748 |
| MasakhaNER 2.0 sentences | 1,964 | 2,181 | 1,633 | 1,613 | 1,883 |

MasakhaNEWS prompts carry the headline and the first 1,000 characters of the article (bodies run to 25,000 characters); the options are that language's own topic labels. MasakhaNER asks for the entities as JSON in the shape `{"PER": [], "ORG": [], "LOC": [], "DATE": []}`; a reply that is not that JSON counts as finding nothing and is reported as `unparsed_rate`. Entities match on type and text, ignoring case and spacing.

## Sampling

`--limit N` draws a seeded random sample of N items per task and language, not the first N. The seed used for the published results is private (`ALBENCH_SAMPLE_SEED`), so the full published sample cannot be redrawn; without it a run uses seed 0 and draws its own sample. The generator depends only on the seed and the task, so:

- every model gets the same items, on every run, so cached answers are reused;
- parallel datasets (AfriMMLU, AfriXNLI, AfriMGSM, Belebele, FLORES+) get the same item ids in every language, so languages are compared on the same questions;
- AfriMMLU, which is stored sorted by subject, is sampled across subjects instead of only the first subject.

Items keep their dataset order inside the sample. Without `--limit` every item runs.

## Held-out items

About one sampled item in five is held out: chosen by a private key (`ALBENCH_HOLDOUT_SALT`), scored on its own, and never published. Every model answers both parts in the same run. A model that scores far higher on the public items than on the held-out ones has most likely been trained on the test, so the leaderboard data carries both overall scores (`splits.public` and `splits.heldout`) beside the combined one. Score rows for each part appear in `scores.json` as `<task>:public` and `<task>:heldout`; the site's groups and overall use only the combined rows.

Without the key, a run scores every item once, with no split.

## Thinking models

Many current models think before they answer, and the thinking is billed as output and counts against the output limit. The runner handles this in four ways:

1. **Reasoning setting per model.** Each model in `config/bench.toml` can set `reasoning`, which is sent as OpenRouter's `reasoning` request object ([docs](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens)). Thinking is switched off with `{ enabled = false }` where the model allows it, and set to `{ effort = "low" }` where thinking is mandatory (GLM 5.3 and the Gemini judge, per `reasoning.mandatory` on `openrouter.ai/api/v1/models`). Models that do not set one use `[run].reasoning`. Local models send nothing (`reasoning = {}`).
2. **Room to answer.** `[run.max_tokens]` sets the output limit per task, thinking included: 4,096 by default, 6,144 for writing and 8,192 for maths.
3. **No answer is not wrong.** Every reply's `finish_reason` is read. An empty reply, a reply with only a think block, or one cut off at the limit (`finish_reason = "length"`) is recorded as `no_answer`. It still counts as not correct in accuracy, and the no-answer rate is reported per model, task and language so a low score from running out of room is visible.
4. **Measured thinking tokens.** `usage.completion_tokens_details.reasoning_tokens` is stored for every item, summed per task and language, and shown per model. Use a `--limit 5` run to set `reasoning_tokens_per_item` for models that still think; until it is set, the estimate marks them "thinking tokens not counted".

Changing a model's reasoning setting or output limit changes the cache key, so those items are asked again.

## Answer parsing

Models that reason aloud often name other options before choosing. The parser takes the last explicit answer: first the last answer statement (`Answer: B`, `The answer is C`, `Idahun: C`, `Jibu: A`, `Amsa: D`, `Azịza: B`), then the last line holding only a letter, then the last mention such as `option D`. Text inside `<think>` blocks is ignored. A reply with none of these is wrong, not no-answer.

## Why not lm-evaluation-harness

EleutherAI's lm-evaluation-harness ships AfroBench and IrokoBench tasks (`afrimmlu`, `afrixnli`, `afrimgsm`, `belebele`, `flores`). The AfriMMLU, AfriXNLI and Belebele tasks there are `output_type: multiple_choice`, scored by comparing the log-likelihood of each option. Chat APIs such as OpenRouter do not return prompt log-probabilities, so those tasks cannot run against the models this benchmark targets. Rather than maintain generative variants inside the harness, this repository has a small runner that asks for the answer letter, parses it, and scores accuracy. The prompts follow the same datasets and splits (test split, all items), so scores are comparable in spirit but not identical to the harness's log-likelihood numbers.

## Quick start

Requires [uv](https://docs.astral.sh/uv/) and Python 3.11 or newer.

```sh
make setup       # install pinned dependencies into .venv
make download    # fetch the open datasets and build the language ID profiles
make test        # run the tests (no network, credentials blanked)
make smoke       # 3 items per task and language against an offline mock model
make estimate    # expected tokens and cost per model; makes no API call
```

A paid run happens only when every chosen model is confirmed in the config and you pass `--confirm`:

```sh
cp .env.example .env              # then add OPENROUTER_API_KEY (and HF_TOKEN for FLORES+)
make run ARGS="--limit 5"         # prints the estimate, then stops
make run ARGS="--limit 5 --confirm"
make run ARGS="--confirm"         # the full run
make report                       # rebuild results/summary.md and results/chart.svg
```

After the first successful run on a machine, the CLI prints one line asking for a GitHub star, then never again. Set `ALBENCH_NO_STAR=1` to hide it; it never shows in CI or when output is piped. `uv run albench star` stars the repo with your own GitHub CLI login, or prints the link when `gh` is not installed.

Useful flags for `estimate`, `run` and `smoke`: `--models kimi-k3.1-pro glm-5.3`, `--tasks afrimmlu flores`, `--langs yo pcm`, `--limit 10`, `--batch` (models marked `batch = true` go through OpenRouter's Batch API at about half price), and `--no-judge` for `run`.

Results go to `results/`:

- `scores.json` and `scores.csv`: one row per model, task, language and metric, including `no_answer_rate`, `input_tokens`, `output_tokens`, `reasoning_tokens` and `cost_usd` for each task and language.
- `models.csv`: one row per model with real cost in USD (token usage from the provider times the config prices), token totals, no-answer %, and the headline scores. The judge's own cost is a separate `judge:<name>` row.
- The published results are also on Hugging Face: [victortimi/african-llm-bench](https://huggingface.co/datasets/victortimi/african-llm-bench).
- `summary.md`: the per-model table (cost, thinking tokens, no-answer %, scores), the per-task tables, and no-answer % by model, task and language.
- `chart.svg`: knowledge and reasoning accuracy per model and language.
- `items/<model>/<task>_<lang>.jsonl`: every answer with its reference, checks, `outcome` (correct, wrong or no_answer), `finish_reason` and token usage.

<!-- After the first published run, paste results/summary.md here and embed results/chart.svg. -->

## Leaderboard site

The public site lives in `web/` (Astro, React, Tailwind, Recharts). After a run:

```bash
uv run albench site-data --results results     # writes leaderboard.json, history.json and a dated snapshot in history/
cd web && npm install && npm run build         # static site in web/dist
```

To work on the design before any run, `uv run albench site-data --preview` writes made-up numbers to `web/src/data/preview.json`, with four made-up past runs in `preview-history.json`. The page shows a "Preview data" banner, and `npm run build` refuses to build without real results.

## Adding a model

Add a block to `config/bench.toml`:

```toml
[[models]]
name = "my-model"                 # used in results and the cache path
endpoint = "openrouter"           # or "local"
slug = "vendor/model-name"        # exactly as listed on openrouter.ai/models
input_per_million = 0.20          # USD per million input tokens
output_per_million = 0.80         # USD per million output tokens
confirmed = true                  # set only after checking slug and prices
reasoning = { enabled = false }   # or { effort = "low" } where thinking cannot be switched off
# reasoning_tokens_per_item = 300 # optional, measured thinking tokens per item for the estimate
```

For a local model, start Ollama or LM Studio yourself, load the model, set `endpoint = "local"` and `slug` to the name the server uses, then try it with `make smoke-local`. The local base URL is in `[endpoints.local]`.

The judge is configured in the `[judge]` block the same way.

## Writing questions and translations

The writing questions are private and are not in this repository, so no model can be trained on them; a run without them skips the writing task and the judge. `data/writing/questions.jsonl` holds the 50 questions in English. `data/writing/translations/<lang>.jsonl` has one line per question with `"text": null` until a native speaker fills it in. A translation is used only when `text` is set and `reviewed` is `true`; until then the English question is sent with an instruction to answer in the target language, and the result row `native_prompt_share` shows how many prompts were native.

These files never contain machine or invented translations. Before publishing results, have native speakers translate and review every question for each language.

## Native rater guide

1. After a run, build the page with `make rating-page`. It writes `results/rating/rate.html` and `results/rating/key.json`.
2. Send only `rate.html` to raters. Keep `key.json` private; it is the only link between answers and models.
3. The rater opens `rate.html` in any browser, offline. They pick their language, enter a name or rater code, and score each answer from 1 to 5. Answers appear in random order with no model names. Progress is saved in the browser.
4. When done, the rater presses Export scores and sends back the `ratings-<name>.json` file.
5. Import all files with `uv run albench ratings-import ratings-*.json`, then `make report`. Human scores appear as their own table.

## Automatic writing checks

- **Language check:** a character n-gram classifier with profiles built from Belebele passages (yo, ig, ha, sw, en), plus a rule that labels English-like text as Nigerian Pidgin when Pidgin function words (`dey`, `wetin`, `una`, `pikin` and others) are frequent. It needs no extra dependency and no model download. GlotLID would be stronger but adds fastText and a large model file.
- **Yorùbá tone marks:** the share of words carrying an acute, grave or macron accent. Mid tone is usually unmarked, so correct text does not reach 1.0; compare against the FLORES+ reference text rather than 1.0.
- **Bible citations (faith questions only):** finds references like `John 3:16`, flags chapters or verse ranges that cannot exist, and flags any quotation printed beside a citation for a reviewer to check against a real translation. Book names in the five languages are not filled in yet (`data/bible/books.json`), so citations using them are reported as unverified, not as errors.

## Datasets and licences

| Dataset | Source | Licence | Access |
|---|---|---|---|
| AfriMMLU, AfriXNLI, AfriMGSM (IrokoBench) | [masakhane](https://huggingface.co/masakhane) on Hugging Face | Apache 2.0 | Open |
| Belebele | [facebook/belebele](https://huggingface.co/datasets/facebook/belebele) | CC BY-SA 4.0 | Open |
| FLORES+ | [openlanguagedata/flores_plus](https://huggingface.co/datasets/openlanguagedata/flores_plus) | CC BY-SA 4.0 | Gated: accept the terms on Hugging Face and set `HF_TOKEN` |
| MasakhaNEWS | [masakhane/masakhanews](https://huggingface.co/datasets/masakhane/masakhanews) | **Non-commercial.** Card: "The licensing status of the data is CC 4.0 Non-Commercial"; Hub metadata says `afl-3.0` | Open |
| AfriSenti | [shmuhammad/AfriSenti-twitter-sentiment](https://huggingface.co/datasets/shmuhammad/AfriSenti-twitter-sentiment) (files from the [masakhane/afrisenti](https://huggingface.co/datasets/masakhane/afrisenti) mirror) | **Unclear.** Both cards: "This AfriSenti is licensed under a Creative Commons Attribution 4.0 International License"; masakhane/afrisenti metadata says `cc-by-nc-sa-2.0` | Open |
| MasakhaNER 2.0 | [masakhane/masakhaner2](https://huggingface.co/datasets/masakhane/masakhaner2) (its loading script reads the files from [masakhane-io/masakhane-ner](https://github.com/masakhane-io/masakhane-ner)) | **Non-commercial.** Card: "The licensing status of the data is CC 4.0 Non-Commercial"; Hub metadata says `afl-3.0` | Open |
| Writing questions | private to the bench | Not published | Not available |

MasakhaNEWS, AfriSenti and MasakhaNER 2.0 are used here for research. Because their cards and metadata disagree, and two of them state a non-commercial licence, treat scores on them as research results: do not use the data, or a product built on it, commercially without checking with the authors. AfriSenti is built from tweets, so the tweet text must not be republished. The benchmark publishes scores only, never the dataset text.

Downloaded data stays in `data/raw/` and is not committed. The language ID profiles in `data/langid/` are derived from Belebele and rebuilt on each machine.

## Limitations

- Layer 1 prompts ask for a letter in a chat reply instead of comparing option log-likelihoods, so numbers differ from papers that used the harness.
- Instructions are in English with the content in the target language. In-language instructions may score differently.
- Nigerian Pidgin has no knowledge, maths or translation data here; it is covered by news topic, sentiment, named entities and writing.
- MasakhaNEWS prompts carry only the opening of each article.
- The language check is a light heuristic. Short answers, names and code-mixed text can be misread, and Pidgin detection depends on a word list.
- The Bible check validates format and chapter ranges only. It does not look up verse text.
- The AI judge has its own biases and its own weaknesses in these languages. Treat it as a signal to compare with human ratings, not a replacement.
- The cost estimate uses characters per token ratios, not each model's tokenizer, and does not count hidden reasoning tokens unless `reasoning_tokens_per_item` is set. Real cost after a run comes from the token usage the provider reports.
- Switching thinking off may lower scores for models built to think; each model's setting is in `config/bench.toml`, so state it when publishing.
- Writing questions are English until native translations are added.

## Tests

```sh
make test
```

Tests run offline: network access and credentials are blocked in `tests/conftest.py`.

## Author

Built and run by [Victor Timi](https://victortimi.com) ([GitHub](https://github.com/victor-timi)).

## Licence

Code is under the Apache License 2.0, see [LICENSE](LICENSE) and [NOTICE](NOTICE). Redistributions must keep the NOTICE file.

The published scores are under CC BY 4.0, see [LICENSE-DATA.md](LICENSE-DATA.md). Credit "African LLM Bench by Victor Timi" when you use them.

The third-party datasets keep their own licences, listed above.

## Citation

Use the "Cite this repository" button on GitHub, or the details in [CITATION.cff](CITATION.cff).
