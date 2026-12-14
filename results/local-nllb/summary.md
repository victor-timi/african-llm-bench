### Per model: real cost, no-answer rate and scores

| Model | Cost USD | Output tok | Thinking tok | No answer % | Knowledge % | News topic % | Sentiment % | NER F1 % | chrF++ en-xx | chrF++ xx-en | Right language % | Judge 1 to 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| nllb-200-3.3b | 0.0000 | 7,864 | 0 | 0.0 | n/a | n/a | n/a | n/a | 46.3 | 57.5 | n/a | n/a |

### Translation, chrF++ English to language

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| nllb-200-3.3b | 26.1 | 44.0 | 54.1 | 61.1 | 46.3 |

### Translation, chrF++ language to English

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| nllb-200-3.3b | 44.8 | 60.8 | 58.8 | 65.5 | 57.5 |

### No answer %, by model, task and language (empty reply or cut off by the output limit)

| Model / task | yo | ig | ha | sw |
|---|---|---|---|---|
| nllb-200-3.3b / flores | 0.0 | 0.0 | 0.0 | 0.0 |
