### Per model: real cost, no-answer rate and scores

| Model | Cost USD | Output tok | Thinking tok | No answer % | Knowledge % | News topic % | Sentiment % | NER F1 % | chrF++ en-xx | chrF++ xx-en | Right language % | Judge 1 to 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 0.1375 | 143,218 | 0 | 0.1 | 74.4 | 88.0 | 64.4 | 70.0 | 47.9 | 57.0 | 90.8 | 4.72 |
| judge:gemini-3.8-flash | 0.1980 | 28,432 | 9,492 | 0.0 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |

### Knowledge and reasoning, accuracy % (mean of AfriMMLU, AfriXNLI, AfriMGSM, Belebele)

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 67.5 | 72.0 | 73.0 | 85.0 | 74.4 |

### Topic classification (MasakhaNEWS), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 90.0 | 84.0 | 88.0 | 94.0 | 84.0 | 88.0 |

### Sentiment (AfriSenti), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 80.0 | 50.0 | 62.0 | 68.0 | 62.0 | 64.4 |

### Named entities (MasakhaNER 2.0), entity F1 %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 69.0 | 55.2 | 70.5 | 77.1 | 78.1 | 70.0 |

### Translation, chrF++ English to language

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 32.0 | 42.3 | 52.8 | 64.5 | 47.9 |

### Translation, chrF++ language to English

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 44.7 | 56.9 | 58.8 | 67.6 | 57.0 |

### Writing, answered in the requested language %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 100.0 | 100.0 | 100.0 | 54.0 | 100.0 | 90.8 |

### AI judge, mean of fluency, correctness, naturalness (1 to 5)

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 | 4.23 | 4.74 | 4.83 | 4.91 | 4.87 | 4.72 |

### No answer %, by model, task and language (empty reply or cut off by the output limit)

| Model / task | yo | ig | ha | pcm | sw |
|---|---|---|---|---|---|
| deepseek-v4.1-flash-1214 / afrimgsm | 2.0 | 0.0 | 2.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| judge:gemini-3.8-flash / judge | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
