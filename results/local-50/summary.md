### Per model: real cost, no-answer rate and scores

| Model | Cost USD | Output tok | Thinking tok | No answer % | Knowledge % | News topic % | Sentiment % | NER F1 % | chrF++ en-xx | chrF++ xx-en | Right language % | Judge 1 to 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gemma-4-e4b | 0.0000 | 1,308,638 | 0 | 0.5 | 58.5 | 82.4 | 56.8 | 64.0 | 35.7 | 44.4 | 82.8 | 2.79 |
| tiny-aya-earth | 0.0000 | 210,313 | 0 | 0.8 | 51.0 | 83.2 | 42.4 | 52.8 | 43.1 | 47.6 | 78.8 | 3.01 |
| n-atlas | 0.0000 | 292,443 | 0 | 1.5 | 42.8 | 78.4 | 60.0 | 37.3 | 33.7 | 46.1 | 61.6 | 2.43 |
| sunflower-32b | 0.0000 | 303,515 | 0 | 1.4 | 35.0 | 77.2 | 44.8 | 16.5 | 25.2 | 26.3 | 26.4 | 1.71 |
| sunflower-14b | 0.0000 | 177,628 | 0 | 0.2 | 30.6 | 78.8 | 47.2 | 14.8 | 24.9 | 27.8 | 31.2 | 1.65 |
| judge:gemini-3.8-flash | 1.2638 | 157,199 | 68,903 | 0.1 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |

### Knowledge and reasoning, accuracy % (mean of AfriMMLU, AfriXNLI, AfriMGSM, Belebele)

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| gemma-4-e4b | 43.5 | 47.0 | 63.5 | 80.0 | 58.5 |
| tiny-aya-earth | 43.5 | 50.0 | 51.5 | 59.0 | 51.0 |
| n-atlas | 42.0 | 43.0 | 53.0 | 33.0 | 42.8 |
| sunflower-32b | 24.5 | 30.5 | 27.5 | 57.5 | 35.0 |
| sunflower-14b | 21.5 | 25.0 | 24.5 | 51.5 | 30.6 |

### Topic classification (MasakhaNEWS), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| tiny-aya-earth | 86.0 | 80.0 | 80.0 | 88.0 | 82.0 | 83.2 |
| gemma-4-e4b | 86.0 | 80.0 | 82.0 | 90.0 | 74.0 | 82.4 |
| sunflower-14b | 84.0 | 82.0 | 60.0 | 86.0 | 82.0 | 78.8 |
| n-atlas | 80.0 | 72.0 | 76.0 | 84.0 | 80.0 | 78.4 |
| sunflower-32b | 84.0 | 78.0 | 58.0 | 90.0 | 76.0 | 77.2 |

### Sentiment (AfriSenti), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| n-atlas | 78.0 | 62.0 | 56.0 | 50.0 | 54.0 | 60.0 |
| gemma-4-e4b | 72.0 | 52.0 | 54.0 | 60.0 | 46.0 | 56.8 |
| sunflower-14b | 40.0 | 32.0 | 54.0 | 56.0 | 54.0 | 47.2 |
| sunflower-32b | 38.0 | 44.0 | 42.0 | 48.0 | 52.0 | 44.8 |
| tiny-aya-earth | 38.0 | 34.0 | 50.0 | 64.0 | 26.0 | 42.4 |

### Named entities (MasakhaNER 2.0), entity F1 %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gemma-4-e4b | 53.8 | 47.5 | 63.3 | 75.6 | 79.8 | 64.0 |
| tiny-aya-earth | 56.6 | 37.6 | 54.9 | 52.2 | 63.0 | 52.8 |
| n-atlas | 32.3 | 25.4 | 44.1 | 31.9 | 52.7 | 37.3 |
| sunflower-32b | 7.2 | 4.7 | 13.8 | 22.2 | 34.6 | 16.5 |
| sunflower-14b | 6.2 | 3.0 | 12.7 | 15.9 | 36.2 | 14.8 |

### Translation, chrF++ English to language

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| tiny-aya-earth | 26.0 | 37.6 | 49.3 | 59.6 | 43.1 |
| gemma-4-e4b | 22.6 | 23.1 | 40.2 | 56.8 | 35.7 |
| n-atlas | 25.6 | 39.8 | 48.5 | 21.0 | 33.7 |
| sunflower-32b | 11.7 | 12.3 | 16.1 | 60.6 | 25.2 |
| sunflower-14b | 11.7 | 12.4 | 15.3 | 60.4 | 25.0 |

### Translation, chrF++ language to English

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| tiny-aya-earth | 36.3 | 46.6 | 48.5 | 59.0 | 47.6 |
| n-atlas | 39.7 | 48.0 | 55.4 | 41.5 | 46.1 |
| gemma-4-e4b | 31.7 | 35.3 | 46.7 | 63.7 | 44.4 |
| sunflower-14b | 16.5 | 17.6 | 16.2 | 60.7 | 27.8 |
| sunflower-32b | 9.9 | 17.1 | 16.0 | 62.1 | 26.3 |

### Writing, answered in the requested language %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gemma-4-e4b | 96.0 | 100.0 | 98.0 | 20.0 | 100.0 | 82.8 |
| tiny-aya-earth | 94.0 | 98.0 | 98.0 | 8.0 | 96.0 | 78.8 |
| n-atlas | 100.0 | 98.0 | 92.0 | 0.0 | 18.0 | 61.6 |
| sunflower-14b | 6.0 | 44.0 | 6.0 | 0.0 | 100.0 | 31.2 |
| sunflower-32b | 2.0 | 30.0 | 2.0 | 0.0 | 98.0 | 26.4 |

### AI judge, mean of fluency, correctness, naturalness (1 to 5)

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| tiny-aya-earth | 2.37 | 3.18 | 3.40 | 2.17 | 3.93 | 3.01 |
| gemma-4-e4b | 1.71 | 1.21 | 2.77 | 4.21 | 4.05 | 2.79 |
| n-atlas | 2.86 | 3.13 | 3.48 | 1.57 | 1.12 | 2.43 |
| sunflower-32b | 1.02 | 1.03 | 1.07 | 1.17 | 4.29 | 1.71 |
| sunflower-14b | 1.00 | 1.03 | 1.03 | 1.03 | 4.16 | 1.65 |

### No answer %, by model, task and language (empty reply or cut off by the output limit)

| Model / task | yo | ig | ha | pcm | sw |
|---|---|---|---|---|---|
| gemma-4-e4b / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / flores | 2.0 | 2.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / writing | 6.0 | 6.0 | 2.0 | 0.0 | 0.0 |
| judge:gemini-3.8-flash / judge | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / afrimgsm | 0.0 | 0.0 | 2.0 | n/a | 4.0 |
| n-atlas / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / masakhaner | 0.0 | 0.0 | 2.0 | 0.0 | 0.0 |
| n-atlas / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / writing | 0.0 | 4.0 | 2.0 | 10.0 | 36.0 |
| sunflower-14b / afrimgsm | 0.0 | 2.0 | 2.0 | n/a | 0.0 |
| sunflower-14b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-14b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| sunflower-14b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-14b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-14b / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-14b / masakhaner | 2.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| sunflower-14b / masakhanews | 0.0 | 0.0 | 2.0 | 0.0 | 0.0 |
| sunflower-14b / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| sunflower-32b / afrimgsm | 2.0 | 16.0 | 12.0 | n/a | 0.0 |
| sunflower-32b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-32b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| sunflower-32b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-32b / belebele | 2.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-32b / flores | 2.0 | 0.0 | 0.0 | n/a | 0.0 |
| sunflower-32b / masakhaner | 0.0 | 4.0 | 0.0 | 0.0 | 8.0 |
| sunflower-32b / masakhanews | 0.0 | 0.0 | 2.0 | 0.0 | 0.0 |
| sunflower-32b / writing | 0.0 | 0.0 | 0.0 | 6.0 | 2.0 |
| tiny-aya-earth / afrimgsm | 2.0 | 4.0 | 4.0 | n/a | 2.0 |
| tiny-aya-earth / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| tiny-aya-earth / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| tiny-aya-earth / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| tiny-aya-earth / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| tiny-aya-earth / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| tiny-aya-earth / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| tiny-aya-earth / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| tiny-aya-earth / writing | 4.0 | 2.0 | 0.0 | 14.0 | 0.0 |
