export type Score = { score: number; se: number | null } | null;
export type GroupKey = "knowledge" | "reasoning" | "understanding" | "translation" | "writing";

export interface WritingCell {
  judge: number | null;
  fluency: number | null;
  correctness: number | null;
  naturalness: number | null;
  lang_match: number | null;
  tone_ratio: number | null;
  human: number | null;
}

export interface ModelResult {
  name: string;
  label: string;
  org: string;
  slug: string;
  open_weights: boolean;
  thinking: boolean;
  price_in: number;
  price_out: number;
  rank: number | null;
  cells: Record<GroupKey, Record<string, Score>>;
  langs: Record<string, Score>;
  groups: Record<GroupKey, Score>;
  overall: Score;
  usage: { items: number; cost_usd: number; cost_per_1k: number; thinking_per_item: number; no_answer_pct: number };
  writing: Record<string, WritingCell>;
  /** Overall on the public items and on the private held-out items; absent in runs without a split. */
  splits?: { public: Score; heldout: Score };
}

export interface Leaderboard {
  schema: number;
  version: string;
  run_date: string;
  preview: boolean;
  languages: { code: string; name: string }[];
  groups: GroupKey[];
  judge: { name: string; label: string };
  items_per_task: Record<string, number>;
  models: ModelResult[];
}

const files = import.meta.glob<{ default: Leaderboard }>(["../data/leaderboard.json", "../data/preview.json"], { eager: true });

/** Real results when published; otherwise the preview file in development; otherwise nothing. */
export function loadLeaderboard(): Leaderboard | null {
  const real = files["../data/leaderboard.json"]?.default;
  if (real) return real;
  return files["../data/preview.json"]?.default ?? null;
}

/** The categorical palette has 8 validated colours; a chart never shows more than this many coloured series. */
export const SERIES_SLOTS = 8;

export const slotColour = (slot: number): string => `var(--color-series-${slot + 1})`;

/** Compare holds three models on phones, where the tray and charts are narrow, and five on wider screens; every model is also named in the legend, so colour is never the only cue. */
export const COMPARE_SLOTS = 3;
export const COMPARE_SLOTS_WIDE = 5;

export interface HistoryModel {
  name: string;
  label: string;
  org: string;
  slug: string;
  rank: number | null;
  overall: Score;
  langs: Record<string, Score>;
}

export interface HistoryRun {
  run_date: string;
  version: string;
  models: HistoryModel[];
}

export interface History {
  schema: number;
  preview: boolean;
  languages: { code: string; name: string }[];
  runs: HistoryRun[];
}

const historyFiles = import.meta.glob<{ default: History }>("../data/*history.json", { eager: true });

/** Every published run, oldest first; the preview history only when there is no real one. */
export function loadHistory(): History | null {
  return historyFiles["../data/history.json"]?.default ?? historyFiles["../data/preview-history.json"]?.default ?? null;
}
