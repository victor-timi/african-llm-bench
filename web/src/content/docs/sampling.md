---
title: "Sampling"
lead: "How questions are drawn so every model sees exactly the same ones."
group: method
order: 4
icon: sample
updated: "2026-12-12"
---

## Seeded sample

A run with `--limit` draws a random sample from each dataset using a fixed seed. The draw depends only on the seed and the task, so every model and every run gets the same question ids.

## Same ids in every language

Parallel datasets have the same questions in each language. The sample uses the same ids across languages, so a model's Yorùbá and Hausa scores come from the same questions.

## Why not the first 100

Datasets are often sorted by subject. The first 100 AfriMMLU questions are all elementary maths, while a seeded sample of 100 spreads across many subjects.
