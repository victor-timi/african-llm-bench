import { copy } from "@/copy/en";
import type { ModelResult } from "@/lib/data";
import { formatScore, formatUsd } from "@/lib/format";

const d = copy.detail;
const s = copy.compare.sections;

export interface FigureRow {
  label: string;
  value: (m: ModelResult) => string;
  /** The number the best mark compares, and which way is better. */
  num?: (m: ModelResult) => number | null;
  better?: "high" | "low";
}

export interface FigureSection {
  title: string;
  rows: FigureRow[];
}

const usd = (pick: (m: ModelResult) => number) => ({ value: (m: ModelResult) => formatUsd(pick(m)), num: pick, better: "low" as const });

export const SECTIONS: FigureSection[] = [
  {
    title: s.scores,
    rows: [
      { label: copy.table.overall, value: (m) => formatScore(m.overall), num: (m) => m.overall?.score ?? null, better: "high" },
      { label: copy.groups.writing, value: (m) => formatScore(m.groups.writing ?? null), num: (m) => m.groups.writing?.score ?? null, better: "high" },
    ],
  },
  {
    title: s.cost,
    rows: [
      { label: d.cost1k, ...usd((m) => m.usage.cost_per_1k) },
      { label: d.costAnswer, ...usd((m) => m.usage.cost_per_1k / 1000) },
      { label: d.priceIn, ...usd((m) => m.price_in) },
      { label: d.priceOut, ...usd((m) => m.price_out) },
    ],
  },
  {
    title: s.reliability,
    rows: [
      { label: d.noAnswer, value: (m) => `${m.usage.no_answer_pct.toFixed(1)}%`, num: (m) => m.usage.no_answer_pct, better: "low" },
      { label: d.thinkingTokens, value: (m) => Math.round(m.usage.thinking_per_item).toLocaleString("en-GB") },
    ],
  },
];

/** The one model holding the best value in a row; none when the row has no direction or the best is shared. */
export function bestOf(row: FigureRow, models: ModelResult[]): Set<string> {
  if (!row.num || !row.better || models.length < 2) return new Set();
  const vals = models.map((m) => ({ name: m.name, v: row.num!(m) })).filter((x): x is { name: string; v: number } => x.v !== null);
  if (vals.length < 2) return new Set();
  const target = row.better === "high" ? Math.max(...vals.map((x) => x.v)) : Math.min(...vals.map((x) => x.v));
  const winners = vals.filter((x) => x.v === target);
  return winners.length === 1 ? new Set([winners[0].name]) : new Set();
}
