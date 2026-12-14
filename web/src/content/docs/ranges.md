---
title: "Margins of error and ranks"
lead: "What the ± numbers mean, in plain words, and why two models can share a rank."
group: method
order: 3
icon: range
updated: "2026-12-13"
---

## The margin of error

Every score comes from a sample of questions, so it carries some luck. The ± beside a score is its margin of error: the real score is very likely within that many points either way. Fewer questions give a wider margin.

For readers who want the statistics, the margin is the 95% confidence interval, 1.96 standard errors either side of the score. Standard errors combine as scores are averaged.

> **Translation and writing have no margin of error yet.** Their scores do not come from a fixed number of right or wrong answers. Repeat runs will add one.

## Tied ranks

```text
rank = 1 + number of models whose whole margin sits above this one
```

Two models whose margins of error overlap share a rank. A lead that sits inside the noise is not a win, so the leaderboard can show two models at rank 1 and the next at rank 3.

## Sample size

With 100 questions per task, a score near 50% has a margin of error of about ±10 points on its own. Averaging many tasks and languages narrows the overall margin a great deal, which is why the overall score is the fairest single number.
