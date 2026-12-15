import type { History, HistoryModel, HistoryRun } from "@/lib/data";

export interface Change {
  name: string;
  label: string;
  delta: number;
  /** Rank in the run before and in the latest run, for rank moves. */
  from?: number;
  to?: number;
}

export interface RunChanges {
  since: string;
  gains: Change[];
  drops: Change[];
  joined: HistoryModel[];
  rankMoves: Change[];
  /** Models scored in both runs, the largest score move among them and the typical margin of error. */
  held: { count: number; biggest: number; margin: number };
}

const byName = (run: HistoryRun) => new Map(run.models.map((m) => [m.name, m]));

/** What moved between the last two runs: score gains and drops, new models, and rank changes. */
export function latestChanges(history: History, limit = Infinity): RunChanges | null {
  const runs = history.runs;
  if (runs.length < 2) return null;
  const previous = byName(runs[runs.length - 2]);
  const latest = runs[runs.length - 1].models;
  const deltas: Change[] = latest.flatMap((m) => {
    const before = previous.get(m.name)?.overall;
    return before && m.overall ? [{ name: m.name, label: m.label, delta: m.overall.score - before.score }] : [];
  });
  const rankMoves = latest.flatMap((m) => {
    const before = previous.get(m.name)?.rank;
    return before && m.rank && before !== m.rank ? [{ name: m.name, label: m.label, delta: before - m.rank, from: before, to: m.rank }] : [];
  });
  const margins = latest.flatMap((m) => (previous.get(m.name)?.overall && m.overall?.se ? [1.96 * m.overall.se] : [])).sort((a, b) => a - b);
  return {
    held: { count: deltas.length, biggest: Math.max(0, ...deltas.map((d) => Math.abs(d.delta))), margin: margins[Math.floor(margins.length / 2)] ?? 0 },
    since: runs[runs.length - 2].run_date,
    gains: deltas.filter((d) => d.delta > 0).sort((a, b) => b.delta - a.delta).slice(0, limit),
    drops: deltas.filter((d) => d.delta < 0).sort((a, b) => a.delta - b.delta).slice(0, limit),
    joined: latest.filter((m) => !previous.has(m.name)),
    rankMoves: rankMoves.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, limit),
  };
}

/** A model that moved: its score change, its rank change, or both. */
export interface Move {
  name: string;
  label: string;
  score?: number;
  rank?: { from: number; to: number; delta: number };
}

/** Score changes and rank moves joined per model, largest score move first, then largest rank move. */
export function mergeMoves(changes: RunChanges): Move[] {
  const moves = new Map<string, Move>();
  for (const c of [...changes.gains, ...changes.drops]) moves.set(c.name, { name: c.name, label: c.label, score: c.delta });
  for (const c of changes.rankMoves) {
    if (!c.from || !c.to) continue;
    const m = moves.get(c.name) ?? { name: c.name, label: c.label };
    moves.set(c.name, { ...m, rank: { from: c.from, to: c.to, delta: c.delta } });
  }
  return [...moves.values()].sort((a, b) => Math.abs(b.score ?? 0) - Math.abs(a.score ?? 0) || Math.abs(b.rank?.delta ?? 0) - Math.abs(a.rank?.delta ?? 0));
}

export type SeriesRow = Record<string, string | number | null>;

/** One row per run, with each model's score in the chosen view ("overall" or a language code). */
export function scoreSeries(history: History, view: string): SeriesRow[] {
  return history.runs.map((run) => {
    const row: SeriesRow = { date: run.run_date };
    for (const m of run.models) {
      const score = view === "overall" ? m.overall : m.langs[view];
      row[m.name] = score ? Math.round(score.score * 10) / 10 : null;
    }
    return row;
  });
}

export type RunRange = "6m" | "1y" | "all";
const RANGE_MONTHS: Record<RunRange, number | null> = { "6m": 6, "1y": 12, all: null };

/** The rows inside the range, counted back from the latest run. */
export function withinRange(rows: SeriesRow[], range: RunRange): SeriesRow[] {
  const months = RANGE_MONTHS[range];
  const last = rows[rows.length - 1];
  if (!months || !last) return rows;
  const start = new Date(`${String(last.date)}T00:00:00Z`);
  start.setUTCMonth(start.getUTCMonth() - months);
  const from = start.toISOString().slice(0, 10);
  return rows.filter((r) => String(r.date) >= from);
}

/** Rank change per model between the last two runs (positive is up); empty until there are two runs. */
export function rankMovesByName(history: History | null): Record<string, number> {
  if (!history || history.runs.length < 2) return {};
  const previous = byName(history.runs[history.runs.length - 2]);
  return Object.fromEntries(history.runs[history.runs.length - 1].models.flatMap((m) => {
    const before = previous.get(m.name)?.rank;
    return before && m.rank ? [[m.name, before - m.rank]] : [];
  }));
}
