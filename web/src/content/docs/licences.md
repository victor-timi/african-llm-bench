---
title: "Licences and citation"
lead: "The licence of every dataset, what that allows, and how to cite the benchmark."
group: reference
order: 3
icon: licence
updated: "2026-12-12"
---

## Datasets

| Dataset | Licence | Use here |
|---|---|---|
| AfriMMLU, AfriXNLI, AfriMGSM (IrokoBench) | Apache 2.0 | Open |
| Belebele | CC BY-SA 4.0 | Open |
| FLORES+ | CC BY-SA 4.0 | Open, gated download; 200 sentences per language republished for the token tax, under the same licence |
| MasakhaNEWS | CC 4.0 Non-Commercial | Research |
| AfriSenti | Unclear, CC BY 4.0 on the card and CC BY-NC-SA on the mirror | Research, tweets never republished |
| MasakhaNER 2.0 | CC 4.0 Non-Commercial | Research |
| Writing questions | CC BY 4.0 | Open, with credit |
| Map outlines (Natural Earth) | Public domain | Shapes for the home page map |

> **Scores, with one exception.** The site and the data files publish scores, never dataset text, apart from the FLORES+ sentences behind the token tax.

## FLORES+ sentences on this site

The token tax Examples view shows 200 FLORES+ sentences in English, Yorùbá, Igbo, Hausa and Kiswahili, and each tokenizer's split of them. They are published in `data/token-tax/examples.json` and the files in `data/token-tax/pieces/`.

- **Source.** [FLORES+](https://huggingface.co/datasets/openlanguagedata/flores_plus) by the [Open Language Data Initiative](https://oldi.org), built on FLORES-200 by the NLLB Team at Meta.
- **Licence.** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The sentences are a sample, unchanged; the token files split them into the pieces each tokenizer produces.
- **Your use.** These files are shared under CC BY-SA 4.0 too, not the benchmark's CC BY 4.0. Credit FLORES+ and the benchmark, and share anything you build from them under the same licence.

## Models with non-commercial licences

Scores for these models are published like any other, but the models themselves may not be used commercially. Check a model's own licence before building on it.

| Model | Licence |
|---|---|
| Tiny Aya Earth | CC BY-NC 4.0 |
| NLLB-200 3.3B | CC BY-NC 4.0 |

## This benchmark

| Part | Licence | What it asks of you |
|---|---|---|
| Runner and site code | Apache 2.0 | Keep the NOTICE file and the copyright line in any copy |
| Writing questions | CC BY 4.0 | Credit the benchmark by name |
| Published scores | CC BY 4.0 | Credit the benchmark by name |
| Token tax sentences and token files | CC BY-SA 4.0 | Credit FLORES+ and the benchmark, and share alike |

## How to cite

Credit it as "African LLM Bench by Victor Timi". The repository's citation file gives the full reference, and GitHub shows it under "Cite this repository".

## Credit

The benchmark is built and run by [Victor Timi](https://victortimi.com).


The datasets come from Masakhane, the IrokoBench authors, Meta's Belebele and FLORES teams, and the AfriSenti and MasakhaNER authors. Their work makes this benchmark possible.
