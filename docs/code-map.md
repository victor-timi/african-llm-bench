# Code map

One line per module. Check here before adding a helper; extend the owner instead of copying.

| Module | What it does |
|---|---|
| `src/albench/cache.py` | Disk cache of model responses keyed by model and item, so reruns never pay twice; `item_key` is the one place the request key is built. |
| `src/albench/chart.py` | Draws one SVG bar chart of knowledge accuracy per model and language for the README. |
| `src/albench/cli.py` | Command-line entry point: albench <command>. |
| `src/albench/client.py` | Chat clients: one for any OpenAI-compatible endpoint (sends the model's `reasoning` object, reads finish reason and reasoning tokens), one mock for tests and smoke runs. |
| `src/albench/commands.py` | Implementations behind each command-line subcommand. |
| `src/albench/overview.py` | One row per model: real cost from token usage, no-answer rate and headline scores, as markdown and `models.csv`. |
| `src/albench/config.py` | Loads config/bench.toml into typed objects: models with their reasoning setting, output limit per task, sample seed. |
| `src/albench/datasets/download.py` | Fetches dataset files (IrokoBench, Belebele, FLORES+, MasakhaNEWS, AfriSenti, MasakhaNER 2.0) into data/raw. |
| `src/albench/datasets/readers.py` | Reads the downloaded dataset files into plain dictionaries. |
| `src/albench/env.py` | The one place that reads credentials: .env loading and lookups by name. |
| `src/albench/estimate.py` | Estimates tokens and dollar cost per model before any paid call. |
| `src/albench/holdout.py` | The private held-out split: a secret key marks about one item in five, scored apart as `<task>:public` and `<task>:heldout` rows (`split_records`, `tag_split`, `untag_split`). |
| `src/albench/judge.py` | Layer 4: an AI judge rates open-ended answers on a 1 to 5 rubric. |
| `src/albench/languages.py` | The benchmark's languages and their codes in each dataset. |
| `src/albench/rating_page.py` | Layer 5: builds a blind, offline HTML page for native-speaker ratings, and reads the exports back. |
| `src/albench/report.py` | Writes scores as JSON and CSV, and builds the markdown summary tables. |
| `src/albench/runner.py` | Runs models over tasks, caching every response, and scores the results. |
| `src/albench/scoring/bibleref.py` | Flags Bible citations in answers that are malformed or that quote text needing a check. |
| `src/albench/scoring/chrf.py` | chrF++ (character n-grams plus word bigrams) through sacrebleu. |
| `src/albench/scoring/langid.py` | Light language identification: character n-gram profiles plus a Nigerian Pidgin rule. |
| `src/albench/scoring/ner.py` | Named entities: gold spans from BIO tags, the model's JSON reply, and entity-level micro F1. |
| `src/albench/scoring/metrics.py` | Item-level and aggregate scores for auto-scored tasks. |
| `src/albench/scoring/parse.py` | Extract a chosen letter (the last explicit answer) or a final number from free-form model output. |
| `src/albench/scoring/task_scores.py` | Aggregate item results into one score row per model, task, language and metric. |
| `src/albench/scoring/usage.py` | No-answer detection (empty or cut off), token usage and dollar cost per model, task and language. |
| `src/albench/scoring/tone.py` | Yoruba tone-mark presence: how many words carry a tone diacritic. |
| `src/albench/scoring/writing_checks.py` | Automatic checks on one open-ended answer: language, Yoruba tone marks, Bible citations on faith questions. |
| `src/albench/site/groups.py` | The site's task groups and how each raw score becomes 0 to 100 above chance, with its standard error. |
| `src/albench/site/aggregate.py` | Cells per model, group and language; language, group and overall means; tied ranks; cost per answer. |
| `src/albench/site/export.py` | Writes `web/src/data/leaderboard.json` from a run's scores and the config (`albench site-data`), with each model's public and held-out overall (`splits`). |
| `src/albench/site/preview.py` | Made-up rows for designing the site, marked preview and refused by the production build. |
| `src/albench/tasks/base.py` | The unit every task produces: one prompt for one model, with its reference. |
| `src/albench/tasks/classification.py` | Layer 1b: MasakhaNEWS topic and AfriSenti sentiment as multiple choice prompts. |
| `src/albench/tasks/knowledge.py` | Layer 1: AfriMMLU, AfriXNLI, AfriMGSM and Belebele as chat prompts. |
| `src/albench/tasks/ner.py` | Layer 1b: MasakhaNER 2.0 sentences, with the entities asked for as strict JSON. |
| `src/albench/tasks/registry.py` | Maps task names to their builders and languages, and draws the seeded `--limit` sample. |
| `src/albench/tasks/translation.py` | Layer 2: FLORES+ devtest translation in both directions. |
| `src/albench/tasks/writing.py` | Layer 3: open-ended questions answered in the target language. |

## Leaderboard site (`web/`)

Astro with React islands, Tailwind and Recharts. It reads one file, `web/src/data/leaderboard.json`; without it, development falls back to `preview.json` and the production build fails.

| Path | What it does |
|---|---|
| `web/src/lib/data.ts` | Types for the data file, the loader, the categorical slot colours (`slotColour`, `SERIES_SLOTS`) and `COMPARE_SLOTS` (three models in compare, the slots that stay distinct all-pairs). |
| `web/src/lib/format.ts` | Score, range, dollar, percent and date formatting. |
| `web/src/lib/board.ts` | Leaderboard filters, score for a language and task view, columns, filtering and sorting (`viewScore`, `columnsFor`, `filterModels`, `sortModels`). |
| `web/scripts/build-africa-map.py` | Builds `web/src/data/africa-map.json` (map paths, language areas, pins) from Natural Earth GeoJSON; run it only to change the map. |
| `web/src/lib/highlights.ts` | `languageHighlights`: best overall, best open model, best value (cheapest within 5 points of the top) and best at reasoning, per language, for the hero card. |
| `web/src/lib/costPicks.ts` | `isFree`, `isGeneral`, `costPoints` (free models at x 0), `frontier` (best value line, starting at the best free general model) and `picks` (best score, best value within 5 points, best open model, within a budget) for the cost chooser. |
| `web/src/components/cost/` | The cost chooser: `CostChooser` (language, task and budget pickers, layout), `CostPlot` (SVG score against cost with budget shading and placed labels), `CostPicks` (the three picks), `CostDetail` (the chosen model's card). |
| `web/src/components/ui/Segmented.tsx` | A small set of exclusive choices on one track with a raised thumb. |
| `web/src/lib/costLabel.ts` | A model's cost text: price per 1,000 answers, or Free for models run on your own machine. |
| `web/src/lib/quickPicks.ts` | Progress quick picks (top five, open models, best value) and whether the selection matches one. |
| `web/src/lib/progressLayout.ts` | Progress plot helpers: run date labels, score domain, last two scores per model, end label spreading. |
| `web/src/components/progress/` | Progress section: `ProgressChart` (toolbar: scores dropdown, range switch, models menu, picked tokens), `ProgressPlot` (SVG lines for every model, end labels, run hover), `ProgressTip` (scores at a run with change), `ModelMenu` (trigger, card or sheet), `ModelList` (menu body), `QuickPicks` (header band), `ModelRow`, `PickedTokens`, `useLinePicks` (any number of picks, ink past the palette), `WhatChanged`. |
| `web/src/lib/rangeTip.ts` | The "Margin of error ±x" line for every score tooltip. |
| `web/src/lib/motion.ts` | `reducedMotion()`, for charts that animate on mount. |
| `web/src/copy/en.ts` | Every string the site shows. |
| `web/src/styles/tokens.css` | Design tokens: light (Paper) and dark (Forest) colours with the lime accent with the gold accent and the page glow (`--page-bg`), seven heat steps with their inks, chart series per theme, fonts (Bricolage Grotesque, Public Sans, IBM Plex Mono), radii, shadows, motion durations and curves. |
| `web/src/styles/motion.css` | Scroll reveals, keyframes, dialog and theme view transitions; all off under reduced motion. |
| `web/src/styles/global.css` | Base styles and utilities: `shell` (page gutters), `bleed` (edge-to-edge bar inside the shell), `display-1`, `display-2`, `title`, `figure`, `eyebrow`, `label`, `numeral` (giant condensed figures), `sheet-grip` and `sheet-group` (phone sheet handle and inset row groups), `lede`, `rule-top`, `hairline`, `hairline-b` (column rules), `tile`, `card` (a block opened by an ink rule), `panel` (floating layers), `grain`, `fx` (standard state transition), `adire` (the divider motif), `[data-tip]` hover tooltips. |
| `web/src/components/theme/` | `ThemeScript` (sets the theme before paint and after page swaps), `ThemeToggle` (System, Light, Dark: a segmented switch from tablet up, one button on phones that grows down to show the other two), `theme.ts` (saves the choice, circular reveal). |
| `web/src/components/motion/reveal.ts` | Reveals `[data-reveal]` blocks once in view and drives the header progress line and hero drift from scroll (motion `inView`, `scroll`). |
| `web/src/components/ui/` | Shared pieces: `Select` with `SelectOptions`, `SelectPanel` (wider screens), `SelectSheet` (phone bottom sheet), `Caret`, `useListKeys`, `usePanelPosition`, `useIsPhone`, `useScrollLock` (the site's dropdown), `Crown` (best-in-row mark), `LanguageChips` (language chips with a code tile, used by the Text language filter and Token tax), `Meter`, `CountUp`, `MotionRoot` (reduced-motion config for each island), `usePicked` (colour slots held per pick), `useMounted`. |
| `web/src/components/leaderboard/` | The interactive leaderboard: `LeaderboardExplorer`, `useBoard`, `FilterBar` (on `FilterShell`, the pinned bar shared with Token tax), `SearchBox`, `BoardTable` (the table at every width, scrolling sideways with the model column pinned), `BoardRow`, `ModelCell`, `SortHeader`, `ScoreText`, `ModelDetail` (four cards: scores by language and task with the board average tick and the model's place, cost and reliability table, the writing judge; pieces in `detail/`), `CompareToggle`, `CompareTray` (floating picked bar with a picked-count badge; fires TRAY_EVENT so the star card steps aside), `CompareDialog`, `CompareCharts`, `CompareFigures` (grouped figures with the best value per row marked), `compareRows` (the figure sections and `bestOf`). |
| `web/src/components/charts/` | `ChartCard` (title, table view, copy link, download image), `ChartTable`, `RankBars` (SVG bars with one active row for highlight, tooltip and keyboard), `useWidth`, `ChartTooltip`, `ModelLegend` (optionally toggles series), `IconButton`, `downloadSvg`. |
| `web/src/components/` | `HeadlineCharts`, `LanguageGrid`, `CostChooser`, `WritingPanel`, `Tabs`, `Badge` (also exports `Icon`, a glyph on its own), and the Astro page parts (`Nav` (Text, Token tax soon, Docs, Star button), `AppWindow` (the headline charts block with its live or preview badge), `Footer`, `EmptyState`, `PreviewBanner`, `AfricaMark` (the brand mark, also `public/favicon.svg`)). |
| `web/src/components/Byline.astro` | The author credit as a quiet text line (built by, name, GitHub), used in the footer. |
| `web/src/components/text/` | The Text pages' shared parts: `views.ts` (the five views and their paths), `TitleBar` (the Text hero: `SectionTitleBar` with the run badge and `Scoreboard`), `Scoreboard` (the two leading models beside the run's five figures, one card), `Spotlight` (one leading model with its score and a bar per language), `ViewIntro` (view title and lead above each non-leaderboard view), `UpdatesTicker`, `Dots`, `useCycle`. |
| `web/src/components/map/AfricaMap.tsx` | The SVG map of the five language areas with the Nigeria lens, and `CODES`. |
| `web/src/components/leaderboard/LanguageMap.tsx` | The language filter: map and chips set the table language, with the four best-in lenses for the choice as `LensTile`s (model cross-fades, score rolls on change). |
| `web/src/components/ui/PickIcon.tsx` | Round icon tile for a pick (best, value, open, reasoning, understanding), shared by the cost picks and the lens tiles. |
| `web/src/components/github/` | `StarPrompt` (corner card asking for a star after real use), `starSnooze` (each click through to GitHub hides it longer, 2 h up to 48 h, then a week on the seventh; closing it or clicking through also hides it for the rest of the browser session) and `GithubMark`. |
| `src/albench/tokentax/` | Token tax: `sample` (the same seeded FLORES+ sentences in English and each language, `example_index`, the worked example sentence), `counters` (free counts and token pieces from a model's own Hugging Face `tokenizer.json`, sources in `config/tokenizers.toml`), `paid` (one-token OpenRouter counts and their estimate), `shape` (tokens per word, characters per token, lone tone mark share, words in a 128k window), `measure` (tokens per sentence, ratio against English, input cost), `run` (free first, paid only with `--confirm` under the cap; writes `results/token-tax/`). |
| `src/albench/tokentax/extra.py` and `config/tokentax-extra.toml` | Models counted for the token tax only (free, open tokenizers, not on the bench); added from `albench watch` finds once approved; never sent a paid call. |
| `src/albench/watch/` | New-model watch (`albench watch`, `make watch`): `fetch` (OpenRouter catalogue and Hugging Face search by language tag and board maker, keyless, urllib), `board` (slugs, repos, makers and owners already in `config/bench.toml` and `config/tokenizers.toml`), `filters` (noise rules: quantised repacks, adapters, tiny models, quiet models, OpenRouter variants; the rule text is the module docstring), `candidates` (`Candidate` from either listing, open or closed, free tokenizer check), `find` (new against the board and the seen list), `cost` (published-sample and full run cost through `estimate_model` and `estimate_judge`, rough hours), `report` (dated markdown with a proposed config entry per model, stdout line), `state` (`data/watch/`: `seen.json`, `pending-token-tax.json`, `new.json`), `notify` (macOS notification), `run` (orchestration). `ops/watch.plist.in` is the launchd template for `make watch-install`; `.github/workflows/watch.yml` files one issue per new model, skipped while the repo is private. |
| `src/albench/site/token_tax.py` | Writes `web/src/data/token-tax.json` from the token tax summary (count date, example sentence) and, under `web/public/data/token-tax/`, `examples.json` (every sampled sentence and each model's count for it) and `pieces/<model>.json` (the text each token covers). |
| `web/src/pages/token-tax/`, `web/src/layouts/TokenTaxPage.astro`, `web/src/components/tokentax/`, `web/src/lib/tokenTax.ts`, `web/src/lib/tokenTaxStats.ts` | The Token tax section, built on the section system: `views.ts` (Leaderboard, Languages, Cost, Examples), `TaxScoreboard` with `TaxSpotlight`s in the hero; `board/` (`TaxBoard`, `useTaxBoard`, `TaxFilterBar`, `TaxRow`, `TaxModelName`, `TaxDetail`); `TaxLanguages` (`TaxGrid` heat grid and a ranked chart per language); `TaxCost` (`TaxPicks`, `TaxCharts`, extra over English); `examples/` (`SentenceExplorer`, `useExamples` fetching the public files, `SentenceList` (pinned, search and paging) with `SentenceRow` (number tile, full sentence, count chips, tax chip, lone marks), `TokenPieces` with lone tone marks marked, `SentenceCounts`, `MarksInsight` (lone mark share card), `ExampleStates` (list skeleton, named failures for the sentence and token piece files, each with a retry)); `TaxYearly` (a year of the tax at 100k, 1M or 10M sentences a month) with `YearRow` (English against the language on one bar, extra a year as the headline); shared `TaxChip` (heat chip with crown, md or sm), `TaxBadges` (`UnitBadge` for the scale, with an optional help card from its ? mark, `CostValue` with a Local badge), `PendingBand`, `taxFormat`. `tokenTaxStats` holds averages, crowns, heat and sorting for any measure; `taxMeasures` defines the five measures (format, heat steps, which end is good); `taxCsv` builds the CSV served at `/data/token-tax.csv`, beside `/data/token-tax.json`. |
| `web/src/layouts/SectionPage.astro`, `web/src/components/section/` | The page system Text and Token tax share: `SectionPage` (nav, hero slot, tabs, view intro, view, footer, keep-tabs scroll), `SectionTitleBar` (`PageHero`, scoreboard slot, Latest line), `SectionTabs` (numbered view tabs from a views list). |
| `web/src/lib/share/`, `web/src/components/share/ShareMeta.astro`, `web/src/copy/share.ts` | Share cards and page meta: `card` (the `ShareCard` type, `describe`, `times`), `textCards` and `taxCards` (each view's headline figure from the site data), `pages` (`sitePages` for every published page, `pageFor` by path), `cards` (the drawn set and the fallback), `url` (`absolute`, `cardImage` from `src/assets/og/`), `schema` (JSON-LD: WebSite and the author on every page, the Dataset on the leaderboard and token tax pages). `ShareMeta` writes the description, author, robots, canonical, Open Graph and Twitter tags and the JSON-LD in `Base`. |
| `web/src/pages/og/`, `web/scripts/og-cards.mjs` | Dev-only card pages (1200x630) and their list; `make og` draws them with an installed Chrome into `web/src/assets/og/`. Nothing here is built for production. |
| `web/src/pages/sitemap.xml.ts`, `web/src/pages/robots.txt.ts`, `web/src/pages/site.webmanifest.ts`, `web/src/pages/404.astro` | The sitemap from `sitePages`, the robots file pointing at it, the web manifest with the PNG icons (`web/public/favicon-48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, drawn from `favicon.svg`), and the not-found page served for any unknown address. |
| `web/src/components/theme/Fonts.astro` | The web font links, shared by `Base` and the card pages. |
| `web/src/lib/loneMark.ts` | `isLoneMark` and `loneMarkShare`, used by the Examples view. |
| `.github/ISSUE_TEMPLATE/` | The "Request a model" issue form, linked from the footer when `PUBLIC_GITHUB_REPO` is set. |
| `web/src/components/ui/StatusPanel.tsx` | A designed state in a fixed frame: icon tile, short title naming what happened, a line below and one action (retry). |
| `web/src/components/ui/ModelIdentity.tsx` | A model in a board row: the rank as a plain figure (lime with a crown for first; a small number in its own column on phones), name with the round expand control, maker chip with a monogram, then badges. Used by the Text and Token tax boards. |
| `web/src/components/ui/ScrollTable.tsx`, `web/src/components/ui/useStickyHead.ts` | Wraps every sideways-scrolling table (leaderboard, token tax board, writing, both heat grids) the way data grids do: the header row stays in view under the pinned bars (`useStickyHead` slides it down, finding the bars by `data-pinned-bar`), the box takes focus and scrolls with the arrow keys, a shadow on the pinned model column once scrolled, an inner shadow on the edge with more to see, and a slim scrollbar rail pinned to the bottom of the screen while the table is in view (`.scroll-*` in `global.css`, `--color-edge` for the shadows). |
| `web/src/components/ui/HeroScoreboard.tsx`, `web/src/components/ui/SpotlightCard.tsx` | A section hero: spotlight cards (eyebrow, name, big figure, rising bars) beside a card of run figures. Text `Scoreboard` and `TaxScoreboard` only map their data into these. |
| `web/src/components/leaderboard/NoMatchPanel.tsx` | The board state when filters hide every model: search tile, message, reset action. Shared by both boards. |
| `web/src/components/ui/ModelHead.tsx` | Model column header (rank chip, name, row count) shared by every model table |
| `web/src/components/ui/CardHeader.tsx` | Card heading row: icon tile, title, optional badge (progress cards) |
| `web/src/components/ui/PanelTitle.tsx` | Label over a display title, used by the Examples sentence and tokenizer panels |
| `web/src/components/ui/Sheet.tsx` | Modal dialog shell (centred, bottom sheet on phones) used by the compare dialog, the progress model sheet and the change tables |
| `web/src/components/progress/ModelSheet.tsx` | One model's full detail in a Sheet, opened from the Progress change lists |
| `web/src/components/ui/Skeleton.tsx` | A pulsing placeholder block shaped like the content it stands for. |
| `web/src/components/ui/SectionHead.tsx` | A section's designed header: eyebrow, title, note and its controls or legend on the right. |
| `web/src/components/text/PageHero.astro` | The hero shared by Text and Token tax: badge, Methodology link (to the section's docs page), display title, lede and the subscribe card. |
| `web/src/components/subscribe/SubscribeArt.tsx` | The subscribe card illustration: rising lime bars under an envelope |
| `web/src/components/analytics/Analytics.astro` and `web/src/lib/analytics.ts` | Cloudflare Web Analytics beacon (cookieless), loaded in `Base.astro` only when `PUBLIC_CF_ANALYTICS_TOKEN` is set. |
| `web/src/components/subscribe/SubscribeBox.tsx` and `web/src/lib/subscribe.ts` | "Get each new run by email" form, on only when `PUBLIC_SUBSCRIBE_URL` is set; posts to the subscribe worker. |
| `web/src/components/subscribe/useHoverFocus.ts` | Focuses the email field when a mouse moves over the hero subscribe card; blurs it once the card scrolls off screen, unless something is typed. |
| `subscribe/` | Cloudflare Worker that adds an email to Resend contacts (and an optional segment); holds `RESEND_API_KEY` as a secret, refuses other origins. |
| `web/src/lib/github.ts` | `PUBLIC_GITHUB_REPO`, the repo link and its star count from GitHub's public API. |
| `web/src/lib/keepTabs.ts` | Keeps the reader at the pinned view tabs when switching views instead of jumping to the top. |
| `web/src/layouts/TextPage.astro` | The Text section's config for `SectionPage`: its views, title and `TitleBar`. |
| `web/src/components/contents/` | Scroll helpers kept from the one-page layout: `useScrollEdges` (sideways strips), `goToSection` and `useActiveSection` (the docs "On this page" list). |
| `src/albench/batch.py` | OpenRouter Batch API adapter: `BatchApi.submit`, `wait`, `results` (cursor pages), with an injectable transport for tests. |
| `src/albench/batch_prefill.py` | `prefill` fills the response cache through batches before a run (models with `batch = true`, then the judge over cached writing answers); failed rows fall back to the normal one-by-one run. |
| `src/albench/star.py` | The one-time star note after a successful run (marker in `~/.config/albench/star-asked`; quiet with `ALBENCH_NO_STAR`, in CI or when piped) and `albench star`, which stars through `gh api` or prints the link. |
| `src/albench/spend.py` | `Budget` stops a run before total OpenRouter spend passes the cap (`ALBENCH_SPEND_CAP_USD` in .env, or `spend_cap_usd` in config `[run]`; a paid run without one is refused); `cost_per_answer` prices a model from its saved answers to reserve batches still running; `openrouter_usage` reads the real total and fails closed. |
| `src/albench/site/history.py` | Dated run snapshots in `history/` and the `history.json` the progress section reads (`snapshot_of`, `save_snapshot`, `load_snapshots`, `build_history`). |
| `web/src/components/progress/` | Progress over time: `ProgressPanel` (section, empty state before the second run), `WhatChanged` (two cards, new models and moves, with score and rank changes joined per model; each shows 5 rows and its header arrow opens the full table in a Sheet; pieces in `changes/`: `ChangeCard`, `rows`, `tables`, `Figures`), `ProgressChart` (line per model, overall or by language), `ModelPicker`, `ProgressTooltip` (also used by the compare charts). |
| `web/src/lib/changes.ts` | `latestChanges` (latest run against the one before), `rankMovesByName` (rank change per model, for the table), and `scoreSeries` (chart rows per run). |
| `web/src/components/docs/` | Docs pages: `Sidebar`, `DocsMenu` and `docsMenu.ts` (the dropdown, a bottom sheet on phones), `Pager`, `DocsToc` (headings with the active marker), `CopyPage`, `ModelsTable` (built from the data file), `DocIcon`, `docsNav` (reading order). |
| `web/src/content/docs/` | The docs pages as Markdown, one topic each; `web/src/content.config.ts` defines their frontmatter. |
| `web/src/styles/prose.css` | Long-form docs text: tables as cards, callouts from block quotes, code blocks, heading anchors. |
| `web/src/pages/` | `index.astro` (the leaderboard, home), `languages`, `progress`, `cost` and `writing` (one page per Text view), `docs/[...slug].astro` (every docs page), `data/leaderboard.json.ts` (the data download). |

Credentials are read only through `albench.env.secret`. Every model call goes through `albench.client` and is cached by `albench.cache`.

| `web/src/components/github/StarArt.tsx` | The star card illustration: a lime star with a rising trail |

## Technical report (`paper/`) and Hugging Face release (`hf/`)

| Path | What it does |
|---|---|
| `paper/main.tex`, `paper/references.bib` | The arXiv technical report; every result number comes from `paper/generated/` (gitignored), never typed by hand. |
| `paper/build_tables.py` | `make paper`: writes the tables, TikZ figures and number macros into `paper/generated/` from `web/src/data/leaderboard.json`, the token tax summary, `config/bench.toml` and `results/combined/scores.json`; models still running show as pending. |
| `paper/inputs.py` | Loads those files (`load`, newest token tax first), `pending_models`, `label`, `is_local`. |
| `paper/texfmt.py` | LaTeX escaping, score with 95% margin, `table`, `macro`, `listing`. |
| `paper/tex_tables.py`, `paper/tex_tokentax.py`, `paper/tex_figures.py`, `paper/tex_macros.py` | The results tables (overall, languages, translation, writing, held-out, datasets), the token tax tables, the bar charts, and the macros the prose quotes (unknown values read "pending"). |
| `hf/export.py` | `make hf-export`: leaderboard, scores, writing and token tax CSVs plus the card into `hf/out/` (gitignored); aggregates only, no answers, item ids, seed or key. |
| `hf/README.md` | The Hugging Face dataset card (configs, licences, what is withheld and why). |
