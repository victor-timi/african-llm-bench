---
pretty_name: African LLM Bench results
license:
  - cc-by-4.0
  - cc-by-sa-4.0
language:
  - yo
  - ig
  - ha
  - pcm
  - sw
  - en
multilinguality: multilingual
task_categories:
  - text-generation
  - translation
  - text-classification
  - token-classification
  - question-answering
tags:
  - evaluation
  - leaderboard
  - benchmark
  - african-languages
  - tokenization
size_categories:
  - 1K<n<10K
configs:
  - config_name: leaderboard
    data_files: leaderboard.csv
    default: true
  - config_name: scores
    data_files: scores.csv
  - config_name: writing
    data_files: writing.csv
  - config_name: token_tax
    data_files: token_tax.csv
---

# African LLM Bench results

Scores of large language models in Yorùbá (`yo`), Igbo (`ig`), Hausa (`ha`), Nigerian Pidgin (`pcm`) and Kiswahili (`sw`), from African LLM Bench: knowledge, reasoning, language understanding, translation and open-ended writing, with measured cost and the token tax each tokenizer charges against English.

This dataset holds results only. It contains no benchmark questions, no prompts, no model answers and no dataset text. The runner, the method and the leaderboard live in the [African LLM Bench repository](https://github.com/victor-timi/african-llm-bench).

## Configs

| Config | File | One row per |
|---|---|---|
| `leaderboard` | `leaderboard.csv` | model, task group and language, on the 0 to 100 scale above chance, with standard errors, tied rank, cost per 1,000 answers and no-answer share; `all` rows hold the group, language and overall means |
| `scores` | `scores.csv` | model, task, split, language and metric: raw accuracy, F1, chrF++ by direction, no-answer rate, input, output and thinking tokens, and cost in USD |
| `writing` | `writing.csv` | model, split, language and metric for the writing task: judge fluency, correctness and naturalness (1 to 5), right-language rate, Yorùbá tone-mark ratio, citation checks, native-prompt share |
| `token_tax` | `token_tax.csv` | model and language: tokens per sentence, ratio to English, tokens per word, characters per token, lone tone-mark share, words in the context window, input cost per 1,000 sentences; models not counted yet have one row with `status = pending` |

`split` is `all` for the combined score, or `public` and `heldout` where a run scored the published items and the private held-out items apart. A large gap between the two suggests a model has seen the public items. `n` is the number of items behind a value.

## How the scores are made

- Each run asks every model the same seeded sample of items per task and language at temperature 0, through an OpenAI-compatible chat API.
- Multiple-choice answers are parsed from the reply; an empty, thinking-only or cut-off reply is a no-answer and counts as not correct.
- Scores are mapped to 0 to 100 above chance, averaged into groups, languages and an overall score; margins are 1.96 standard errors.
- Writing answers are rated 1 to 5 by an AI judge that is not on the leaderboard. Native-speaker ratings are not in this release.
- Cost is the provider's reported token usage times the model's list price. Local models have no price.
- The token tax counts the same FLORES+ sentences in English and in each language, with each model's public tokenizer or, for closed models, the provider's input count.

The method is written up in full in the repository's docs and technical report.

## What is not included, and why

- **Benchmark questions and dataset text.** The source datasets keep their own licences, and some do not allow republishing (AfriSenti is built from tweets).
- **Model answers and item ids.** Per-item answers would reveal which items are held out, so they stay private. Aggregate scores for the held-out items are included.
- **The writing questions.** They are private so they cannot be trained on.
- **The sample seed and the held-out key.** They are private so the published sample and the held-out split cannot be redrawn.

## Licences

- `leaderboard`, `scores` and `writing`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit "African LLM Bench by Victor Timi".
- `token_tax`: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The measures are counted on sentences from [FLORES+](https://huggingface.co/datasets/openlanguagedata/flores_plus) (Open Language Data Initiative; FLORES-200, NLLB Team at Meta), which is CC BY-SA 4.0, so they are shared alike. No sentence text is included. Credit FLORES+ and African LLM Bench, and share adaptations under the same licence.

The scores are computed on third-party datasets that keep their own licences: AfriMMLU, AfriXNLI and AfriMGSM (IrokoBench, Apache 2.0), Belebele (CC BY-SA 4.0), FLORES+ (CC BY-SA 4.0), MasakhaNEWS and MasakhaNER 2.0 (non-commercial CC 4.0 on their cards), and AfriSenti (CC BY 4.0 on its card, CC BY-NC-SA on a mirror). Treat scores on the non-commercial sets as research results. Some evaluated models also carry non-commercial licences; check a model's own licence before building on it.

## Limitations

- Instructions are in English with content in the target language, and multiple-choice items are answered as a letter in a chat reply, so values differ from log-likelihood harness numbers.
- Nigerian Pidgin has no knowledge, reasoning or translation set in these sources, and no FLORES+ text, so it has no token tax.
- The writing questions are sent in English with an instruction to answer in the language until native translations are reviewed.
- The AI judge has its own biases in these languages.
- Prices change; costs use list prices at the time of each run.

## Citation

Cite the benchmark as "African LLM Bench by Victor Timi". The repository's `CITATION.cff` gives the full reference.
