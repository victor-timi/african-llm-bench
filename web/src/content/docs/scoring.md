---
title: "Scoring scale"
lead: "How each raw result becomes a 0 to 100 score above chance, and how scores are averaged."
group: method
order: 2
icon: scale
updated: "2026-12-12"
---

## From raw result to 0 to 100

<div class="not-prose my-6 grid gap-3 sm:grid-cols-4">
  <div class="card p-4"><p class="text-sm text-muted">Dataset</p><p class="mt-1 font-head text-lg font-semibold">Raw score</p></div>
  <div class="card p-4"><p class="text-sm text-muted">Group</p><p class="mt-1 font-head text-lg font-semibold">Mean of datasets</p></div>
  <div class="card p-4"><p class="text-sm text-muted">Language</p><p class="mt-1 font-head text-lg font-semibold">Mean of groups</p></div>
  <div class="card bg-ember-soft p-4"><p class="text-sm text-ember">Overall</p><p class="mt-1 font-head text-lg font-semibold">Mean of languages</p></div>
</div>

Each step has equal weight. A group or language with no result is left out of the mean, never counted as zero.

## Multiple choice

```text
score = 100 × (raw − chance) ÷ (1 − chance)
```

Guessing scores 0 and a perfect run scores 100. A result below chance shows as 0.

| Dataset | Options | Chance |
|---|---|---|
| AfriMMLU, Belebele | 4 | 25% |
| AfriXNLI, AfriSenti | 3 | 33% |
| MasakhaNEWS | 5 to 7 topics | 1 ÷ topics |
| AfriMGSM, MasakhaNER 2.0 | open answer | 0 |

## Translation

chrF++ is already on a 0 to 100 scale. The score is the mean of both directions.

## Writing

The judge marks fluency, correctness and naturalness from 1 to 5. The mean of the three becomes 0 to 100.

```text
score = 100 × (mark − 1) ÷ 4
```
