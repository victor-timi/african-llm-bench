---
title: "Data file"
lead: "The shape of the JSON behind the site, for anyone who wants to re-plot or check it."
group: reference
order: 2
icon: data
updated: "2026-12-14"
---

The whole leaderboard is one file, [leaderboard.json](../../data/leaderboard.json). The runner writes it with `albench site-data`.

The same results are on Hugging Face as a dataset, [victortimi/african-llm-bench](https://huggingface.co/datasets/victortimi/african-llm-bench): the leaderboard, every score, the writing judge's marks and the token tax, as CSV files ready for `datasets.load_dataset`.

## Top level

| Field | Meaning |
|---|---|
| `version` | Benchmark version |
| `run_date` | Day the scores were written |
| `languages` | Codes and names in display order |
| `items_per_task` | Questions per task and language |
| `judge` | The judge model |
| `models` | One entry per model |

## Each model

| Field | Meaning |
|---|---|
| `rank` | Tied rank on the overall score |
| `overall` | Score and standard error |
| `langs` | Score per language |
| `groups` | Score per task group |
| `cells` | Score per group and language |
| `usage` | Questions, cost, cost per 1,000 answers, thinking tokens, no-answer share |
| `writing` | Judge marks, right-language share, tone marks and native rating per language |

A score is `{ "score": 0 to 100, "se": standard error or null }`, or `null` where there is no result.

## History

Every export also saves the run as `history/<run date>.json` in the repository and rebuilds `history.json` beside the leaderboard. Each snapshot keeps every model's rank, overall score and score per language, so the site can show what changed since the last run and each model's score over time.
