---
title: "Models and settings"
lead: "Every model on the leaderboard, its provider id, price and thinking setting."
group: reference
order: 1
icon: models
updated: "2026-12-12"
---

Models are called through OpenRouter at temperature 0. Prices are OpenRouter list prices in US dollars per million tokens, checked against the models list before each run.

## Models run locally

Some models are not on OpenRouter, so they run on a local machine through Ollama or their own server. They have no list price, so the site shows them as Local and places them left of the dollar axis on the cost chart.

| Model | Note |
|---|---|
| N-ATLaS | Built for Nigerian languages. |
| Sunflower 14B and 32B | Built by Sunbird AI for Ugandan and East African languages. The scores Sunbird publishes come from its own test sets, so they differ from the scores here. |
| Gemma 4 E4B, Tiny Aya Earth | Small models that run on a laptop. |
| NLLB-200 3.3B | A translation model, scored on translation only, as a reference baseline. Meta built both NLLB and FLORES, the translation test set, so its translation scores may be flattering. It has no Nigerian Pidgin. Never counted as best value. |
