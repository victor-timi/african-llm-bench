---
title: "Tasks and datasets"
lead: "Which datasets feed each task group, what they ask, and which languages they cover."
group: method
order: 1
icon: tasks
updated: "2026-12-12"
---

## Coverage

| Dataset | Group | Yorùbá | Igbo | Hausa | Pidgin | Kiswahili |
|---|---|---|---|---|---|---|
| AfriMMLU | Knowledge | Yes | Yes | Yes | No | Yes |
| Belebele | Knowledge | Yes | Yes | Yes | No | Yes |
| AfriXNLI | Reasoning | Yes | Yes | Yes | No | Yes |
| AfriMGSM | Reasoning | Yes | Yes | Yes | No | Yes |
| MasakhaNEWS | Understanding | Yes | Yes | Yes | Yes | Yes |
| AfriSenti | Understanding | Yes | Yes | Yes | Yes | Yes |
| MasakhaNER 2.0 | Understanding | Yes | Yes | Yes | Yes | Yes |
| FLORES+ | Translation | Yes | Yes | Yes | No | Yes |
| Writing questions | Writing | Yes | Yes | Yes | Yes | Yes |

> **Nigerian Pidgin is scored on understanding and writing only.** No knowledge, reasoning or translation set exists for it yet. A dash means no result, and a mean never fills a missing group.

## Knowledge

AfriMMLU is multiple-choice exam questions across many subjects, translated by people. Belebele is reading comprehension, one passage and four answers.

## Reasoning

AfriXNLI asks whether one sentence follows from another, three options. AfriMGSM is school arithmetic word problems, scored on the final number.

## Understanding

MasakhaNEWS gives a headline and the start of an article and asks for its topic. AfriSenti asks whether a tweet is positive, neutral or negative. MasakhaNER 2.0 asks the model to list the people, organisations, places and dates in a sentence, scored as entity F1.

## Translation

FLORES+ sentences are translated from English into the language and back, scored with chrF++.

## Writing

Fifty everyday questions on health, money, farming, school, family, work, government, technology, and faith and values. The model answers in the language. See [Writing, judge and raters](../writing/).
