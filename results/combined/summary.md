### Per model: real cost, no-answer rate and scores

| Model | Cost USD | Output tok | Thinking tok | No answer % | Knowledge % | News topic % | Sentiment % | NER F1 % | chrF++ en-xx | chrF++ xx-en | Right language % | Judge 1 to 5 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| gemini-4-hydrogen | 6.9355 | 846,463 | 734,184 | 0.0 | 87.5 | 88.8 | 73.2 | 79.7 | 49.9 | 63.1 | 96.8 | 4.99 |
| claude-sonnet-5.5 | 4.4301 | 344,433 | 0 | 0.0 | 87.0 | 85.6 | 69.2 | 76.1 | 46.3 | 63.1 | 96.0 | 4.86 |
| gpt-6.2-sol | 1.3616 | 78,663 | 237 | 0.0 | 86.8 | 89.6 | 73.6 | 78.0 | 45.0 | 59.4 | 93.6 | 4.97 |
| kimi-k3.1-pro | 2.1446 | 252,770 | 97,628 | 0.0 | 76.6 | 88.4 | 65.6 | 71.9 | 46.2 | 57.0 | 92.4 | 4.52 |
| glm-5.3 | 0.2510 | 161,434 | 43,718 | 0.0 | 76.0 | 87.6 | 63.6 | 69.4 | 45.2 | 58.2 | 93.2 | 3.95 |
| muse-glimmer-30b | 0.7240 | 498,720 | 0 | 0.0 | 74.6 | 86.4 | 64.4 | 71.3 | 44.8 | 56.1 | 93.6 | 4.21 |
| deepseek-v4-flash | 0.0800 | 130,748 | 0 | 0.1 | 74.4 | 88.0 | 62.8 | 70.1 | 49.2 | 58.0 | 92.4 | 4.75 |
| deepseek-v4.1-flash-1214 | 0.1375 | 143,218 | 0 | 0.1 | 74.4 | 88.0 | 64.4 | 70.0 | 47.9 | 57.0 | 90.8 | 4.72 |
| gemma-4-31b | 0.1203 | 130,854 | 0 | 0.1 | 73.4 | 86.0 | 64.8 | 73.9 | 43.9 | 55.4 | 91.2 | 4.04 |
| claude-haiku-5.5 | 0.1540 | 210,201 | 0 | 0.0 | 73.2 | 88.0 | 60.8 | 72.3 | 45.1 | 56.1 | 97.2 | 4.52 |
| deepseek-v4-pro | 0.4939 | 124,599 | 0 | 0.0 | 67.8 | 84.8 | 60.8 | 75.0 | 49.5 | 60.0 | 97.2 | 4.81 |
| mistral-large-4 | 6.4187 | 2,941,693 | 2,862,480 | 10.8 | 67.6 | 83.6 | 61.2 | 59.9 | 46.8 | 51.1 | 97.2 | 4.27 |
| qwen4-35b-a3b | 0.0348 | 178,382 | 0 | 0.0 | 66.4 | 87.6 | 54.0 | 66.8 | 42.2 | 52.9 | 95.6 | 3.19 |
| mimo-v2.6-pro | 0.5367 | 439,209 | 0 | 2.4 | 66.0 | 86.0 | 62.4 | 69.1 | 39.4 | 56.2 | 87.2 | 3.37 |
| gemma-4-e4b | 0.0000 | 1,308,638 | 0 | 0.5 | 58.5 | 82.4 | 56.8 | 64.0 | 35.7 | 44.4 | 82.8 | 2.79 |
| command-a-plus | 2.1527 | 1,371,420 | 1,161,343 | 3.6 | 52.2 | 82.0 | 55.2 | 60.9 | 30.0 | 37.4 | 60.4 | 1.90 |
| tiny-aya-earth | 0.0000 | 210,313 | 0 | 0.8 | 51.0 | 83.2 | 42.4 | 52.8 | 43.1 | 47.6 | 78.8 | 3.01 |
| n-atlas | 0.0000 | 292,443 | 0 | 1.5 | 42.8 | 78.4 | 60.0 | 37.3 | 33.7 | 46.1 | 61.6 | 2.43 |
| sunflower-32b | 0.0000 | 303,515 | 0 | 1.4 | 35.0 | 77.2 | 44.8 | 16.5 | 25.2 | 26.3 | 26.4 | 1.71 |
| sunflower-14b | 0.0000 | 177,628 | 0 | 0.2 | 30.6 | 78.8 | 47.2 | 14.8 | 24.9 | 27.8 | 31.2 | 1.65 |
| judge:gemini-3.8-flash | 4.6012 | 599,237 | 218,343 | 0.4 | n/a | n/a | n/a | n/a | n/a | n/a | n/a | n/a |
| nllb-200-3.3b | 0.0000 | 7,864 | 0 | 0.0 | n/a | n/a | n/a | n/a | 46.3 | 57.5 | n/a | n/a |

### Knowledge and reasoning, accuracy % (mean of AfriMMLU, AfriXNLI, AfriMGSM, Belebele)

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| gemini-4-hydrogen | 85.5 | 90.0 | 83.5 | 91.0 | 87.5 |
| claude-sonnet-5.5 | 85.5 | 85.0 | 86.5 | 91.0 | 87.0 |
| gpt-6.2-sol | 83.0 | 88.0 | 84.0 | 92.0 | 86.8 |
| kimi-k3.1-pro | 68.5 | 72.0 | 76.5 | 89.5 | 76.6 |
| glm-5.3 | 69.0 | 74.0 | 75.5 | 85.5 | 76.0 |
| muse-glimmer-30b | 67.0 | 74.5 | 72.5 | 84.5 | 74.6 |
| deepseek-v4-flash | 66.0 | 73.5 | 72.0 | 86.0 | 74.4 |
| deepseek-v4.1-flash-1214 | 67.5 | 72.0 | 73.0 | 85.0 | 74.4 |
| gemma-4-31b | 67.0 | 68.0 | 72.5 | 86.0 | 73.4 |
| claude-haiku-5.5 | 67.0 | 66.5 | 75.0 | 84.5 | 73.2 |
| deepseek-v4-pro | 58.5 | 64.5 | 69.0 | 79.0 | 67.8 |
| mistral-large-4 | 54.0 | 65.5 | 69.5 | 81.5 | 67.6 |
| qwen4-35b-a3b | 58.0 | 65.0 | 65.5 | 77.0 | 66.4 |
| mimo-v2.6-pro | 54.5 | 63.0 | 65.0 | 81.5 | 66.0 |
| gemma-4-e4b | 43.5 | 47.0 | 63.5 | 80.0 | 58.5 |
| command-a-plus | 47.5 | 45.5 | 42.0 | 74.0 | 52.2 |
| tiny-aya-earth | 43.5 | 50.0 | 51.5 | 59.0 | 51.0 |
| n-atlas | 42.0 | 43.0 | 53.0 | 33.0 | 42.8 |
| sunflower-32b | 24.5 | 30.5 | 27.5 | 57.5 | 35.0 |
| sunflower-14b | 21.5 | 25.0 | 24.5 | 51.5 | 30.6 |

### Topic classification (MasakhaNEWS), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gpt-6.2-sol | 92.0 | 86.0 | 88.0 | 96.0 | 86.0 | 89.6 |
| gemini-4-hydrogen | 92.0 | 88.0 | 86.0 | 92.0 | 86.0 | 88.8 |
| kimi-k3.1-pro | 92.0 | 90.0 | 82.0 | 94.0 | 84.0 | 88.4 |
| claude-haiku-5.5 | 94.0 | 88.0 | 82.0 | 88.0 | 88.0 | 88.0 |
| deepseek-v4-flash | 92.0 | 86.0 | 82.0 | 96.0 | 84.0 | 88.0 |
| deepseek-v4.1-flash-1214 | 90.0 | 84.0 | 88.0 | 94.0 | 84.0 | 88.0 |
| glm-5.3 | 90.0 | 88.0 | 88.0 | 92.0 | 80.0 | 87.6 |
| qwen4-35b-a3b | 86.0 | 92.0 | 76.0 | 98.0 | 86.0 | 87.6 |
| muse-glimmer-30b | 90.0 | 80.0 | 84.0 | 94.0 | 84.0 | 86.4 |
| gemma-4-31b | 90.0 | 88.0 | 80.0 | 90.0 | 82.0 | 86.0 |
| mimo-v2.6-pro | 90.0 | 84.0 | 78.0 | 92.0 | 86.0 | 86.0 |
| claude-sonnet-5.5 | 88.0 | 86.0 | 82.0 | 90.0 | 82.0 | 85.6 |
| deepseek-v4-pro | 88.0 | 82.0 | 82.0 | 92.0 | 80.0 | 84.8 |
| mistral-large-4 | 88.0 | 86.0 | 80.0 | 88.0 | 76.0 | 83.6 |
| tiny-aya-earth | 86.0 | 80.0 | 80.0 | 88.0 | 82.0 | 83.2 |
| gemma-4-e4b | 86.0 | 80.0 | 82.0 | 90.0 | 74.0 | 82.4 |
| command-a-plus | 84.0 | 82.0 | 72.0 | 88.0 | 84.0 | 82.0 |
| sunflower-14b | 84.0 | 82.0 | 60.0 | 86.0 | 82.0 | 78.8 |
| n-atlas | 80.0 | 72.0 | 76.0 | 84.0 | 80.0 | 78.4 |
| sunflower-32b | 84.0 | 78.0 | 58.0 | 90.0 | 76.0 | 77.2 |

### Sentiment (AfriSenti), accuracy %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gpt-6.2-sol | 86.0 | 64.0 | 80.0 | 76.0 | 62.0 | 73.6 |
| gemini-4-hydrogen | 84.0 | 62.0 | 84.0 | 82.0 | 54.0 | 73.2 |
| claude-sonnet-5.5 | 80.0 | 66.0 | 70.0 | 72.0 | 58.0 | 69.2 |
| kimi-k3.1-pro | 76.0 | 60.0 | 62.0 | 80.0 | 50.0 | 65.6 |
| gemma-4-31b | 68.0 | 52.0 | 66.0 | 80.0 | 58.0 | 64.8 |
| muse-glimmer-30b | 78.0 | 56.0 | 66.0 | 72.0 | 50.0 | 64.4 |
| deepseek-v4.1-flash-1214 | 80.0 | 50.0 | 62.0 | 68.0 | 62.0 | 64.4 |
| glm-5.3 | 64.0 | 72.0 | 58.0 | 66.0 | 58.0 | 63.6 |
| deepseek-v4-flash | 80.0 | 50.0 | 60.0 | 70.0 | 54.0 | 62.8 |
| mimo-v2.6-pro | 78.0 | 56.0 | 60.0 | 66.0 | 52.0 | 62.4 |
| mistral-large-4 | 68.0 | 60.0 | 58.0 | 70.0 | 50.0 | 61.2 |
| claude-haiku-5.5 | 76.0 | 56.0 | 54.0 | 64.0 | 54.0 | 60.8 |
| deepseek-v4-pro | 64.0 | 60.0 | 60.0 | 72.0 | 48.0 | 60.8 |
| n-atlas | 78.0 | 62.0 | 56.0 | 50.0 | 54.0 | 60.0 |
| gemma-4-e4b | 72.0 | 52.0 | 54.0 | 60.0 | 46.0 | 56.8 |
| command-a-plus | 62.0 | 54.0 | 48.0 | 54.0 | 58.0 | 55.2 |
| qwen4-35b-a3b | 60.0 | 42.0 | 50.0 | 66.0 | 52.0 | 54.0 |
| sunflower-14b | 40.0 | 32.0 | 54.0 | 56.0 | 54.0 | 47.2 |
| sunflower-32b | 38.0 | 44.0 | 42.0 | 48.0 | 52.0 | 44.8 |
| tiny-aya-earth | 38.0 | 34.0 | 50.0 | 64.0 | 26.0 | 42.4 |

### Named entities (MasakhaNER 2.0), entity F1 %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gemini-4-hydrogen | 81.4 | 70.9 | 71.3 | 87.4 | 87.6 | 79.7 |
| gpt-6.2-sol | 82.0 | 68.4 | 68.8 | 85.5 | 85.0 | 78.0 |
| claude-sonnet-5.5 | 83.2 | 64.3 | 70.5 | 84.3 | 78.4 | 76.1 |
| deepseek-v4-pro | 75.2 | 63.5 | 67.4 | 82.5 | 86.4 | 75.0 |
| gemma-4-31b | 72.6 | 63.0 | 71.7 | 85.1 | 77.1 | 73.9 |
| claude-haiku-5.5 | 76.5 | 61.4 | 71.9 | 79.1 | 72.5 | 72.3 |
| kimi-k3.1-pro | 76.8 | 53.9 | 71.2 | 76.1 | 81.3 | 71.9 |
| muse-glimmer-30b | 72.7 | 61.1 | 62.5 | 80.3 | 80.0 | 71.3 |
| deepseek-v4-flash | 71.0 | 57.7 | 71.4 | 72.9 | 77.5 | 70.1 |
| deepseek-v4.1-flash-1214 | 69.0 | 55.2 | 70.5 | 77.1 | 78.1 | 70.0 |
| glm-5.3 | 53.1 | 58.9 | 70.2 | 82.3 | 82.3 | 69.4 |
| mimo-v2.6-pro | 73.2 | 53.7 | 65.2 | 76.6 | 76.6 | 69.1 |
| qwen4-35b-a3b | 59.1 | 55.4 | 65.0 | 77.1 | 77.1 | 66.8 |
| gemma-4-e4b | 53.8 | 47.5 | 63.3 | 75.6 | 79.8 | 64.0 |
| command-a-plus | 56.9 | 45.5 | 56.1 | 70.9 | 75.3 | 60.9 |
| mistral-large-4 | 63.3 | 47.5 | 61.2 | 62.7 | 64.7 | 59.9 |
| tiny-aya-earth | 56.6 | 37.6 | 54.9 | 52.2 | 63.0 | 52.8 |
| n-atlas | 32.3 | 25.4 | 44.1 | 31.9 | 52.7 | 37.3 |
| sunflower-32b | 7.2 | 4.7 | 13.8 | 22.2 | 34.6 | 16.5 |
| sunflower-14b | 6.2 | 3.0 | 12.7 | 15.9 | 36.2 | 14.8 |

### Translation, chrF++ English to language

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| gemini-4-hydrogen | 34.5 | 46.7 | 53.6 | 64.8 | 49.9 |
| deepseek-v4-pro | 32.5 | 45.8 | 52.9 | 66.7 | 49.5 |
| deepseek-v4-flash | 33.3 | 43.7 | 54.6 | 65.2 | 49.2 |
| deepseek-v4.1-flash-1214 | 32.0 | 42.3 | 52.8 | 64.5 | 47.9 |
| mistral-large-4 | 29.3 | 43.0 | 51.7 | 63.0 | 46.8 |
| claude-sonnet-5.5 | 32.8 | 40.5 | 50.1 | 61.9 | 46.3 |
| nllb-200-3.3b | 26.1 | 44.0 | 54.1 | 61.1 | 46.3 |
| kimi-k3.1-pro | 29.0 | 41.9 | 51.1 | 62.9 | 46.2 |
| glm-5.3 | 26.6 | 43.7 | 51.0 | 59.5 | 45.2 |
| claude-haiku-5.5 | 27.8 | 39.3 | 49.4 | 63.7 | 45.1 |
| gpt-6.2-sol | 31.1 | 42.0 | 48.7 | 58.1 | 45.0 |
| muse-glimmer-30b | 23.7 | 43.6 | 52.2 | 59.7 | 44.8 |
| gemma-4-31b | 29.1 | 37.0 | 46.5 | 63.2 | 43.9 |
| tiny-aya-earth | 26.0 | 37.6 | 49.3 | 59.6 | 43.1 |
| qwen4-35b-a3b | 28.2 | 37.6 | 45.9 | 57.1 | 42.2 |
| mimo-v2.6-pro | 26.1 | 22.5 | 45.9 | 62.9 | 39.4 |
| gemma-4-e4b | 22.6 | 23.1 | 40.2 | 56.8 | 35.7 |
| n-atlas | 25.6 | 39.8 | 48.5 | 21.0 | 33.7 |
| command-a-plus | 18.9 | 26.6 | 18.7 | 55.9 | 30.0 |
| sunflower-32b | 11.7 | 12.3 | 16.1 | 60.6 | 25.2 |
| sunflower-14b | 11.7 | 12.4 | 15.3 | 60.4 | 25.0 |

### Translation, chrF++ language to English

| Model | yo | ig | ha | sw | Mean |
|---|---|---|---|---|---|
| claude-sonnet-5.5 | 53.2 | 62.4 | 64.4 | 72.6 | 63.1 |
| gemini-4-hydrogen | 52.8 | 66.6 | 63.2 | 69.7 | 63.1 |
| deepseek-v4-pro | 47.1 | 61.6 | 62.2 | 69.3 | 60.0 |
| gpt-6.2-sol | 49.3 | 61.4 | 62.3 | 64.5 | 59.4 |
| glm-5.3 | 46.1 | 58.4 | 60.1 | 68.2 | 58.2 |
| deepseek-v4-flash | 44.6 | 59.0 | 59.4 | 68.9 | 58.0 |
| nllb-200-3.3b | 44.8 | 60.8 | 58.8 | 65.5 | 57.5 |
| kimi-k3.1-pro | 48.7 | 47.5 | 61.5 | 70.5 | 57.1 |
| deepseek-v4.1-flash-1214 | 44.7 | 56.9 | 58.8 | 67.6 | 57.0 |
| mimo-v2.6-pro | 44.6 | 53.0 | 58.2 | 69.1 | 56.2 |
| claude-haiku-5.5 | 45.3 | 50.6 | 59.3 | 69.5 | 56.1 |
| muse-glimmer-30b | 43.3 | 55.8 | 57.4 | 68.0 | 56.1 |
| gemma-4-31b | 43.7 | 51.8 | 58.6 | 67.5 | 55.4 |
| qwen4-35b-a3b | 41.7 | 52.1 | 52.4 | 65.3 | 52.9 |
| mistral-large-4 | 41.9 | 46.5 | 50.6 | 65.3 | 51.1 |
| tiny-aya-earth | 36.3 | 46.6 | 48.5 | 59.0 | 47.6 |
| n-atlas | 39.7 | 48.0 | 55.4 | 41.5 | 46.1 |
| gemma-4-e4b | 31.7 | 35.3 | 46.7 | 63.7 | 44.4 |
| command-a-plus | 31.1 | 35.6 | 28.5 | 54.3 | 37.4 |
| sunflower-14b | 16.5 | 17.6 | 16.2 | 60.7 | 27.8 |
| sunflower-32b | 9.9 | 17.1 | 16.0 | 62.1 | 26.3 |

### Writing, answered in the requested language %

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| claude-haiku-5.5 | 100.0 | 100.0 | 92.0 | 94.0 | 100.0 | 97.2 |
| deepseek-v4-pro | 100.0 | 100.0 | 100.0 | 86.0 | 100.0 | 97.2 |
| mistral-large-4 | 98.0 | 100.0 | 100.0 | 88.0 | 100.0 | 97.2 |
| gemini-4-hydrogen | 100.0 | 100.0 | 100.0 | 84.0 | 100.0 | 96.8 |
| claude-sonnet-5.5 | 100.0 | 100.0 | 100.0 | 80.0 | 100.0 | 96.0 |
| qwen4-35b-a3b | 100.0 | 98.0 | 100.0 | 80.0 | 100.0 | 95.6 |
| gpt-6.2-sol | 100.0 | 100.0 | 100.0 | 68.0 | 100.0 | 93.6 |
| muse-glimmer-30b | 100.0 | 100.0 | 100.0 | 68.0 | 100.0 | 93.6 |
| glm-5.3 | 100.0 | 100.0 | 100.0 | 66.0 | 100.0 | 93.2 |
| deepseek-v4-flash | 100.0 | 100.0 | 100.0 | 62.0 | 100.0 | 92.4 |
| kimi-k3.1-pro | 100.0 | 100.0 | 96.0 | 66.0 | 100.0 | 92.4 |
| gemma-4-31b | 100.0 | 98.0 | 100.0 | 58.0 | 100.0 | 91.2 |
| deepseek-v4.1-flash-1214 | 100.0 | 100.0 | 100.0 | 54.0 | 100.0 | 90.8 |
| mimo-v2.6-pro | 98.0 | 100.0 | 94.0 | 44.0 | 100.0 | 87.2 |
| gemma-4-e4b | 96.0 | 100.0 | 98.0 | 20.0 | 100.0 | 82.8 |
| tiny-aya-earth | 94.0 | 98.0 | 98.0 | 8.0 | 96.0 | 78.8 |
| n-atlas | 100.0 | 98.0 | 92.0 | 0.0 | 18.0 | 61.6 |
| command-a-plus | 92.0 | 74.0 | 36.0 | 0.0 | 100.0 | 60.4 |
| sunflower-14b | 6.0 | 44.0 | 6.0 | 0.0 | 100.0 | 31.2 |
| sunflower-32b | 2.0 | 30.0 | 2.0 | 0.0 | 98.0 | 26.4 |

### AI judge, mean of fluency, correctness, naturalness (1 to 5)

| Model | yo | ig | ha | pcm | sw | Mean |
|---|---|---|---|---|---|---|
| gemini-4-hydrogen | 4.99 | 5.00 | 5.00 | 5.00 | 4.99 | 4.99 |
| gpt-6.2-sol | 4.94 | 4.95 | 5.00 | 4.97 | 4.97 | 4.97 |
| claude-sonnet-5.5 | 4.95 | 4.46 | 4.97 | 4.97 | 4.97 | 4.86 |
| deepseek-v4-pro | 4.62 | 4.77 | 4.78 | 5.00 | 4.88 | 4.81 |
| deepseek-v4-flash | 4.44 | 4.75 | 4.73 | 4.93 | 4.91 | 4.75 |
| deepseek-v4.1-flash-1214 | 4.23 | 4.74 | 4.83 | 4.91 | 4.87 | 4.72 |
| claude-haiku-5.5 | 4.71 | 3.51 | 4.51 | 4.92 | 4.95 | 4.52 |
| kimi-k3.1-pro | 3.79 | 4.41 | 4.63 | 4.91 | 4.85 | 4.52 |
| mistral-large-4 | 3.43 | 4.00 | 4.25 | 4.93 | 4.73 | 4.27 |
| muse-glimmer-30b | 2.98 | 4.64 | 4.11 | 4.81 | 4.51 | 4.21 |
| gemma-4-31b | 3.23 | 2.97 | 4.33 | 4.97 | 4.69 | 4.04 |
| glm-5.3 | 2.66 | 4.01 | 3.89 | 4.99 | 4.23 | 3.95 |
| mimo-v2.6-pro | 2.01 | 2.23 | 3.49 | 4.48 | 4.66 | 3.37 |
| qwen4-35b-a3b | 2.48 | 3.01 | 2.69 | 4.63 | 3.13 | 3.19 |
| tiny-aya-earth | 2.37 | 3.18 | 3.40 | 2.17 | 3.93 | 3.01 |
| gemma-4-e4b | 1.71 | 1.21 | 2.77 | 4.21 | 4.05 | 2.79 |
| n-atlas | 2.86 | 3.13 | 3.48 | 1.57 | 1.12 | 2.43 |
| command-a-plus | 1.86 | 1.31 | 1.04 | 2.68 | 2.61 | 1.90 |
| sunflower-32b | 1.02 | 1.03 | 1.07 | 1.17 | 4.29 | 1.71 |
| sunflower-14b | 1.00 | 1.03 | 1.03 | 1.03 | 4.16 | 1.65 |

### No answer %, by model, task and language (empty reply or cut off by the output limit)

| Model / task | yo | ig | ha | pcm | sw |
|---|---|---|---|---|---|
| claude-haiku-5.5 / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-haiku-5.5 / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-haiku-5.5 / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-haiku-5.5 / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-haiku-5.5 / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-haiku-5.5 / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-haiku-5.5 / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-haiku-5.5 / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-haiku-5.5 / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-sonnet-5.5 / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-sonnet-5.5 / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-sonnet-5.5 / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-sonnet-5.5 / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-sonnet-5.5 / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-sonnet-5.5 / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| claude-sonnet-5.5 / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-sonnet-5.5 / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| claude-sonnet-5.5 / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| command-a-plus / afrimgsm | 6.0 | 14.0 | 2.0 | n/a | 0.0 |
| command-a-plus / afrimmlu | 2.0 | 2.0 | 2.0 | n/a | 2.0 |
| command-a-plus / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| command-a-plus / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| command-a-plus / belebele | 0.0 | 0.0 | 2.0 | n/a | 0.0 |
| command-a-plus / flores | 0.0 | 4.0 | 8.0 | n/a | 0.0 |
| command-a-plus / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| command-a-plus / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| command-a-plus / writing | 8.0 | 34.0 | 58.0 | 0.0 | 0.0 |
| deepseek-v4-flash / afrimgsm | 2.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-flash / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-flash / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-flash / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-flash / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-flash / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-flash / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-flash / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-flash / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-pro / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-pro / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-pro / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-pro / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-pro / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-pro / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4-pro / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-pro / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4-pro / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / afrimgsm | 2.0 | 0.0 | 2.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| deepseek-v4.1-flash-1214 / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| deepseek-v4.1-flash-1214 / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemini-4-hydrogen / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemini-4-hydrogen / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemini-4-hydrogen / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemini-4-hydrogen / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemini-4-hydrogen / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemini-4-hydrogen / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemini-4-hydrogen / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemini-4-hydrogen / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemini-4-hydrogen / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-31b / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-31b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-31b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-31b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-31b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-31b / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-31b / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-31b / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-31b / writing | 0.0 | 2.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / flores | 2.0 | 2.0 | 0.0 | n/a | 0.0 |
| gemma-4-e4b / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gemma-4-e4b / writing | 6.0 | 6.0 | 2.0 | 0.0 | 0.0 |
| glm-5.3 / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| glm-5.3 / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| glm-5.3 / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| glm-5.3 / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| glm-5.3 / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| glm-5.3 / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| glm-5.3 / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| glm-5.3 / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| glm-5.3 / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gpt-6.2-sol / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gpt-6.2-sol / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gpt-6.2-sol / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gpt-6.2-sol / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gpt-6.2-sol / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gpt-6.2-sol / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| gpt-6.2-sol / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gpt-6.2-sol / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| gpt-6.2-sol / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| judge:gemini-3.8-flash / judge | 0.0 | 0.0 | 0.0 | 0.0 | 2.0 |
| kimi-k3.1-pro / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| kimi-k3.1-pro / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| kimi-k3.1-pro / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| kimi-k3.1-pro / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| kimi-k3.1-pro / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| kimi-k3.1-pro / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| kimi-k3.1-pro / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| kimi-k3.1-pro / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| kimi-k3.1-pro / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| mimo-v2.6-pro / afrimgsm | 2.0 | 6.0 | 0.0 | n/a | 0.0 |
| mimo-v2.6-pro / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| mimo-v2.6-pro / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| mimo-v2.6-pro / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| mimo-v2.6-pro / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| mimo-v2.6-pro / flores | 0.0 | 2.0 | 0.0 | n/a | 0.0 |
| mimo-v2.6-pro / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| mimo-v2.6-pro / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| mimo-v2.6-pro / writing | 48.0 | 36.0 | 2.0 | 0.0 | 0.0 |
| mistral-large-4 / afrimgsm | 28.0 | 18.0 | 12.0 | n/a | 6.0 |
| mistral-large-4 / afrimmlu | 16.0 | 10.0 | 24.0 | n/a | 8.0 |
| mistral-large-4 / afrisenti | 6.0 | 0.0 | 2.0 | 0.0 | 0.0 |
| mistral-large-4 / afrixnli | 32.0 | 10.0 | 18.0 | n/a | 12.0 |
| mistral-large-4 / belebele | 60.0 | 40.0 | 18.0 | n/a | 12.0 |
| mistral-large-4 / flores | 0.0 | 2.0 | 0.0 | n/a | 0.0 |
| mistral-large-4 / masakhaner | 24.0 | 10.0 | 18.0 | 10.0 | 26.0 |
| mistral-large-4 / masakhanews | 2.0 | 0.0 | 2.0 | 0.0 | 2.0 |
| mistral-large-4 / writing | 2.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| muse-glimmer-30b / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| muse-glimmer-30b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| muse-glimmer-30b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| muse-glimmer-30b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| muse-glimmer-30b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| muse-glimmer-30b / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| muse-glimmer-30b / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| muse-glimmer-30b / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| muse-glimmer-30b / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / afrimgsm | 0.0 | 0.0 | 2.0 | n/a | 4.0 |
| n-atlas / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| n-atlas / masakhaner | 0.0 | 0.0 | 2.0 | 0.0 | 0.0 |
| n-atlas / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| n-atlas / writing | 0.0 | 4.0 | 2.0 | 10.0 | 36.0 |
| nllb-200-3.3b / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / afrimgsm | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / afrimmlu | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / afrisenti | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| qwen4-35b-a3b / afrixnli | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / belebele | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / flores | 0.0 | 0.0 | 0.0 | n/a | 0.0 |
| qwen4-35b-a3b / masakhaner | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| qwen4-35b-a3b / masakhanews | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
| qwen4-35b-a3b / writing | 0.0 | 0.0 | 0.0 | 0.0 | 0.0 |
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
