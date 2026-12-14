# Screen spec: leaderboard (`web/src/pages/index.astro`)

## Purpose

Show how well each model handles Yorùbá, Igbo, Hausa, Nigerian Pidgin and Kiswahili, what each answer costs, and let a reader explore, filter and compare models.

## Data

Only `web/src/data/leaderboard.json` and `history.json` (preview files in development only). Ranks come from the data and stay tied where the data ties them. A control the data cannot support is not rendered (rank movement needs two runs; the progress chart needs two runs).

## Layout, top to bottom

1. Preview banner (preview data only).
2. Header: logo, brand, Leaderboard and Docs tabs, theme switch (System, Light, Dark), download data. Scroll progress line along its bottom edge.
3. Hero (see Hero below).
4. Snapshot window: the three headline charts (overall, writing, cost per 1,000 answers). Hovering a model in one chart highlights it in all three: the bar under the pointer (the whole row is its hit area) stays full colour and the rest dim; the tooltip comes from the same active row; arrow keys move it when the chart has focus; leaving the chart clears it. Each chart keeps table view, copy link and download image.
5. Section strip (below xl, pinned) or "On this page" card (xl, pinned), marking the section being read.
6. Sections, numbered: Leaderboard, By language and task, Progress, Score against cost, Writing, Method.
7. Footer: brand, byline, data and docs links, licence.

## Hero

The landing view states what the benchmark is, who leads and how big the run is, using the full width with no side cards.

- Top line, over a hairline: the run date kicker and the updates ticker (one update at a time with its kind and date, cycling every 7 seconds, with pick buttons; it holds on hover or focus and under reduced motion; the empty state says "No updates yet").
- Oversized headline across the page, the second line in the accent.
- Below it, two columns: the lede, the calls to action ("See the leaderboard", filled, scrolls to the leaderboard; "How it is measured", an underlined link to the scoring docs) and the byline as a quiet text line; beside them the greeting, the five greetings cycling in the display face with the language name and five language buttons.
- Top of the board: the models sharing the best rank as giant scores counting up, each with a bar, name and maker; the tie badge stays. The first carries the accent.
- Figures row: models, languages, tasks, questions per model and version, counting up, separated by hairlines.
- Scroll cue: a round button with an arrow that nudges down three times, scrolling to the headline charts.
- The adire motif runs as a thin divider band under the hero and above the footer.
- Phone (under 640px): one composed column. The byline sits as a small line under the lede, then the two calls to action as equal halves of one row (primary filled, secondary on a raised fill, same height). The greeting is one unit: a header row with the language name on the left and dot switcher on the right, the big greeting under it; the "Welcome" kicker shows from 640px up. The top scores sit as rows (score left, name right, bar below); figures in two columns.
- Text in the five languages (anything with `lang` set to yo, ig, ha, pcm or sw) uses `--font-african`, Noto Sans Display loaded as one text subset, so dot-below and tone marks stack correctly; Bricolage Grotesque detaches them. The greeting's swap clip keeps padding above and below so marks are never cut.
- Buttons and pills show depth by fill and soft shadow only.

## Leaderboard section

- Filter bar, pinned under the header while the table scrolls: search (model or maker, with a clear button), language dropdown (all or one), task group dropdown (all or one), both the site's own `Select`, weights segmented (All, Open, Closed), thinking segmented (All, Thinking, No thinking), result count badge, reset (disabled when nothing is filtered).
- Table: rank tile (data rank, ties shared), rank movement badge (two runs or more), model (name, maker, open or closed badge, thinking badge), score for the chosen view with 95% range and a bar, one column per language (or per task group when a language is chosen), cost per 1,000 answers, no-answer rate, compare checkbox. Every numeric header sorts; sorting reorders with a glide. Model name column stays put when the table scrolls sideways.
- Row click or the expand button opens the detail panel: score per language, score per task group, cost per answer, cost per 1,000, no-answer rate, thinking tokens per answer, list prices, and the writing judge per language with the right-language share.
- Compare: tick up to three models; a tray appears at the bottom with their chips and Compare. The compare dialog (bottom sheet on phones) shows a radar by language, bars by task group and a side-by-side figures table.
- States: rows, filtered rows, no match (designed empty state with Reset filters), detail open, compare tray, compare dialog.

## Other sections

- By language and task: task tabs, seven-step heat legend, heatmap; hovering a cell rings it and lights its row and column names; the tooltip gives the margin of error.
- Progress: designed empty state before the second run; then what changed, range and view tabs, model picker, line chart.
- Score against cost: log-scale scatter, best value line drawing in, open or closed legend that toggles each group.
- Writing: language tabs, judge score with bar, fluency, correctness, naturalness, right language, tone marks (Yorùbá), native rating badge.
- Method: four points and the link to the full method.

## Margin of error

The ± beside a score is called the margin of error everywhere. Its tooltip reads only "Margin of error ±x" (`table.range`); the explanation lives in docs/ranges.md.

## Copy keys (`web/src/copy/en.ts`)

`theme.*`, `board.*` (filters, compare, detail, empty), `hero.top*`, `chart.*`, `table.*`, `sections.*`, plus existing keys. No em dashes, no filler hint lines.

## Motion

See `design-direction.md`. All motion stops under reduced motion.
