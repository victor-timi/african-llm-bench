# Design direction: Broadsheet

The leaderboard site's visual language. Tokens live in `web/src/styles/tokens.css`; motion in `web/src/styles/motion.css`.

## Idea

A magazine data story. The page reads like a well-made data feature in a newspaper: oversized headlines, giant numbers, a narrow measure for prose, and columns held together by hairline rules and whitespace instead of boxes. Ink on warm paper, with one strong terracotta accent kept for emphasis, the top scores and the heat scale.

## References and what was taken

| Reference | Taken |
|---|---|
| FT visual and data journalism | Kicker, headline and standfirst at the top of every chapter; hairline rules as the column grid; tables with ruled rows, left-aligned, tabular figures. |
| Bloomberg graphics | Enormous condensed numerals as the lead visual; one accent against ink; bars drawn inline in table rows. |
| The Pudding | The data as the hero, with text and numbers revealed as you scroll; playful but legible type in motion. |
| Stripe Sessions | Huge display type with tight tracking, generous whitespace, counters that run once when first seen. |
| Artificial Analysis, LMArena | The leaderboard mechanics kept from the last direction: filter row above the table, ranks with margins, detail rows, cost frontier on a log axis. |

## Type

- Display: Bricolage Grotesque, heavy (700 to 800), tight tracking. Its width axis runs to 75%, used condensed for giant numerals and the rank column.
- Text and interface: Public Sans, with tabular figures in every table and figure.
- Code and data labels: IBM Plex Mono.
- All three load from Google Fonts in `Base.astro`, as the fonts did before.
- Scale: hero headline up to 9rem, chapter headings up to 4.5rem, lead numerals up to 10rem. Prose stays at a 65-character measure.

## Colour

Paper and forest with one lime accent, chosen 14 December 2026. Every text pair clears 4.5:1 on page, surface and raised.

- Light ("Paper"): an off-white page `#f4f5f0` with a faint lime glow top right, white cards (`card`: hairline border, soft shadow, 18px radius), forest ink `#11281d`, muted `#46534b`, faint `#5c675f`.
- Dark ("Forest"): a deep forest page `#0d1d16`, cards `#13281f`, cream ink `#f1f5ea`.
- Accent: lime fill `#d4f36a` with forest ink in both modes; accent text `#3a6a12` light and `#d4f36a` dark. The logo mark uses the accent text colour.
- Leaderboard rows are separate white cards (`border-spacing`), the sorted column tinted lime.
- Heat: seven steps from pale lime to deep forest (light) and forest up to lime (dark), each with its own ink at 4.5:1 or better.
- The subscribe card sits at the top of every Text page: deep forest with a lime glow and a drawn bar-and-envelope illustration in both modes, the note and status shown as a badge.
- Green and red only for status.

## Structure

- Chapters, not cards: each section opens with a numbered kicker, a large heading and a lede, then its content on the page itself.
- Rules: a 2px ink rule opens each chapter; hairlines divide table rows, figure columns and side notes. No boxed cards, no window chrome, no pill chips.
- Floating layers keep a surface and a soft shadow because they float: dropdown panels, bottom sheets, dialogs, tooltips, the compare tray.
- Controls are flat: text tabs with an accent underline that slides, round icon buttons on a raised fill, a filled primary button. Depth only by fill and shadow, never a light top edge or a hairline outline.
- Every control is drawn by the site (`ui/Select`, bottom sheets on phones); no native select, checkbox, radio or range.
- The adire motif stays as a thin dotted divider under the hero and above the footer, never behind text.

## Motion

- One set of intents (`--dur-fast`, `--dur-base`, `--dur-slow`, `--ease-out-soft`, `--ease-spring`).
- Scroll: headings and numbers rise in line by line; figures count up once; bars and lines draw in; a scroll progress rule under the header.
- State: underline tabs slide, sort reorders glide, rows expand by height, panels and sheets ease in, the theme switches with a circular reveal.
- Pages: Astro view transitions between the leaderboard and the docs.
- Nothing loops except the hero greeting and the updates ticker, which hold on hover or focus. Everything is still under `prefers-reduced-motion`.
