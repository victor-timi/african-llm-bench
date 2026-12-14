---
title: "Token tax"
lead: "How the same sentences are counted in English and in each language, and how that becomes a price."
group: method
order: 7
icon: scale
updated: "2026-12-14"
---

## What is counted

200 FLORES+ sentences are picked with the run seed, and the same sentence ids are taken in English, Yorùbá, Igbo, Hausa and Kiswahili. FLORES+ is a professional translation set, so every language carries the same meaning. Nigerian Pidgin has no FLORES+ text, so it is not counted.

## The ratio

For each model, the tokens for all 200 sentences in a language are divided by the tokens for the same 200 sentences in English. 1.00x means no tax; 2.50x means the language needs two and a half tokens for every English one. The average on the leaderboard is the plain mean over the four languages.

## How tokens are counted

| Method | When | Cost |
|---|---|---|
| Tokenizer file | The model publishes its `tokenizer.json` on Hugging Face | Free, counted on this machine |
| Provider count | Closed models: the input tokens the provider bills for a one-token reply, less the chat wrapper's own tokens | Paid, cents per model |
| Local count | Models served locally, counted through the local endpoint | Free |

Special tokens such as the start of a message are left out, so only the sentence itself is counted. Models whose tokenizer is gated, or that need a provider count, are listed as not counted yet until their count is in.

When a provider refuses to read a sentence (a content filter), that one sentence is counted with the nearest public tokenizer from the same maker instead: Gemma 4 for Gemini 4 Hydrogen, which refused 1 of its 1,000 sentences.

## The cost

Cost per 1,000 sentences is the average tokens per sentence, times 1,000, times the model's list input price. Output is left out, because the answer's length depends on the task rather than on the language of the question. Local models have no list price.

## The examples

The examples view shows all 200 sentences of the sample, searchable, in English and every counted language. The token pieces come from each tokenizer's character offsets, so a piece is exactly the text one token covers. A piece that is only an accent mark sits on a dotted circle so it can be read.

## Licence of the published sentences

The sentences on the examples view, and the files behind it (`data/token-tax/examples.json` and the files in `data/token-tax/pieces/`), are FLORES+ text.

- **Source.** [FLORES+](https://huggingface.co/datasets/openlanguagedata/flores_plus) by the [Open Language Data Initiative](https://oldi.org), built on FLORES-200 by the NLLB Team at Meta.
- **Licence.** [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The sentences are a sample, unchanged; the token files split them into the pieces each tokenizer produces.
- **Shared alike.** These files are shared under CC BY-SA 4.0, not the CC BY 4.0 that covers the scores. Credit FLORES+ and African LLM Bench, and share what you build from them under the same licence.
