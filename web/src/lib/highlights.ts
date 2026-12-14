import type { Leaderboard, ModelResult, Score } from "@/lib/data";
import { isGeneral } from "@/lib/costPicks";

export type Lens = "top" | "open" | "value" | "reasoning" | "understanding";

export interface Highlight { lens: Lens; label: string; org: string; score: number; cost: number; model: ModelResult }

/** Points behind the leader a model may be and still count as good value. */
const VALUE_GAP = 5;

const scoreOf = (s: Score | null | undefined): number | null => (s ? s.score : null);

function bestBy(models: ModelResult[], lens: Lens, read: (m: ModelResult) => number | null): Highlight | null {
  const ranked = models.filter((m) => read(m) !== null).sort((a, b) => (read(b) ?? 0) - (read(a) ?? 0));
  const m = ranked[0];
  if (!m) return null;
  return { lens, label: m.label, org: m.org, score: read(m) ?? 0, cost: m.usage.cost_per_1k, model: m };
}

function bestValue(models: ModelResult[], read: (m: ModelResult) => number | null): Highlight | null {
  const top = Math.max(...models.map((m) => read(m) ?? 0));
  const near = models.filter((m) => isGeneral(m) && (read(m) ?? -1) >= top - VALUE_GAP).sort((a, b) => a.usage.cost_per_1k - b.usage.cost_per_1k);
  return bestBy(near.slice(0, 1), "value", read);
}

/** Four views of one language, or of all languages with code "all": best overall, best open model, best value, best at reasoning (understanding where reasoning was not tested). */
export function languageHighlights(data: Leaderboard, code: string): Highlight[] {
  const all = code === "all";
  const lang = (m: ModelResult) => scoreOf(all ? m.overall : m.langs[code]);
  const cell = (g: "reasoning" | "understanding") => (m: ModelResult) => scoreOf(all ? m.groups[g] : m.cells[g][code]);
  const task = bestBy(data.models, "reasoning", cell("reasoning")) ?? bestBy(data.models, "understanding", cell("understanding"));
  return [
    bestBy(data.models, "top", lang),
    bestBy(data.models.filter((m) => m.open_weights), "open", lang),
    bestValue(data.models, lang),
    task,
  ].filter((h): h is Highlight => h !== null);
}
