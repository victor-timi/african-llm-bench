# Data licence

The benchmark's own data is licensed under the
[Creative Commons Attribution 4.0 International licence (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).

This covers:

- published scores and result files in `results/` and `web/src/data/leaderboard.json`

You may share and adapt this data for any purpose, including commercially, as long as you give credit:

> African LLM Bench by Victor Timi, CC BY 4.0, https://github.com/victor-timi/african-llm-bench

The third-party datasets used to make the scores (AfriMMLU, AfriXNLI, AfriMGSM, Belebele, FLORES+, MasakhaNEWS, AfriSenti, MasakhaNER 2.0) keep their own licences, listed in the README. This licence does not cover them.

## FLORES+ sentences in the token tax

The token tax files `web/public/data/token-tax/examples.json` and `web/public/data/token-tax/pieces/*.json` hold 200 sentences per language from FLORES+, and each tokenizer's split of them. They are not covered by the CC BY 4.0 licence above.

- Source: [FLORES+](https://huggingface.co/datasets/openlanguagedata/flores_plus) by the Open Language Data Initiative, built on FLORES-200 by the NLLB Team at Meta
- Licence: [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](https://creativecommons.org/licenses/by-sa/4.0/)
- Changes: a sample of 200 sentence ids, text unchanged; the pieces files split each sentence into tokens

These files are shared under the same CC BY-SA 4.0 licence. Credit both sources, and share adaptations alike:

> Sentences from FLORES+ (Open Language Data Initiative; FLORES-200, NLLB Team at Meta), CC BY-SA 4.0, via African LLM Bench, https://github.com/victor-timi/african-llm-bench
