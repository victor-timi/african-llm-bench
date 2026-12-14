---
title: "Overview"
lead: "What the benchmark measures, how a score is made, and where to go next."
group: start
order: 1
icon: overview
updated: "2026-12-12"
---

African LLM Bench scores AI models in Yorùbá, Igbo, Hausa, Nigerian Pidgin and Kiswahili. Every model answers the same questions, in the same language, with the same settings. The code, the questions and every setting live in the repository, so anyone can rerun a score.

> **Scores are research results.** Some datasets carry non-commercial licences. The site publishes scores, never dataset text, apart from the FLORES+ sentences behind the token tax, which keep their CC BY-SA 4.0 licence. See [Licences and citation](../licences/).

## What a score means

A score runs from 0 to 100. Zero is what guessing would get, and 100 is a perfect run. Scores are averaged into five task groups, then into a score per language, then into one overall score.

## The five task groups

| Group | What it asks | Datasets |
|---|---|---|
| Knowledge | Facts and reading comprehension | AfriMMLU, Belebele |
| Reasoning | Logic and arithmetic | AfriXNLI, AfriMGSM |
| Understanding | Topic, sentiment and names in real text | MasakhaNEWS, AfriSenti, MasakhaNER 2.0 |
| Translation | English to the language and back | FLORES+ |
| Writing | Everyday questions answered in the language | 50 questions written for this benchmark |

## Who made it

African LLM Bench is built and run by [Victor Timi](https://victortimi.com), a software engineer. Code, questions and results are on [GitHub](https://github.com/victor-timi).

## Where to go next

- [Tasks and datasets](../tasks/) for what each dataset holds and which languages it covers.
- [Scoring scale](../scoring/) for how raw results become 0 to 100.
- [Margins of error and ranks](../ranges/) for the ± numbers and tied ranks.
- [Reproduce a score](../reproduce/) to run it yourself.
