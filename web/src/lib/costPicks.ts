import { viewScore, type BoardFilters } from "@/lib/board";
import type { Leaderboard, ModelResult } from "@/lib/data";

export interface CostPoint { m: ModelResult; x: number; y: number; se: number | null; open: boolean; free: boolean }
export interface Picks { best?: CostPoint; value?: CostPoint; open?: CostPoint }

/** Points closer than this to the best score still count as good value. */
export const VALUE_GAP = 5;
/** Costs below this sit on the left edge of the log axis. */
export const COST_FLOOR = 0.01;

/** No list price: the model is run on your own machine. */
export const isFree = (m: ModelResult) => m.price_in === 0 && m.price_out === 0;
/** Answers general questions, not only translation, so it can stand in for a chat model. */
export const isGeneral = (m: ModelResult) => [m.groups.knowledge, m.groups.reasoning, m.groups.understanding].some((s) => s);

/** One point per model with a score for this language and task; free models carry x 0 and sit in their own strip. */
export function costPoints(data: Leaderboard, lang: string, group: BoardFilters["group"]): CostPoint[] {
  return data.models.flatMap((m) => {
    const s = viewScore(m, lang, group);
    const free = isFree(m);
    if (!s || (!free && m.usage.cost_per_1k <= 0)) return [];
    return [{ m, x: free ? 0 : Math.max(m.usage.cost_per_1k, COST_FLOOR), y: s.score, se: s.se, open: m.open_weights, free }];
  });
}

const top = (ps: CostPoint[]) => ps.reduce<CostPoint | undefined>((a, p) => (!a || p.y > a.y ? p : a), undefined);

/** The best value line: the best free general model, then each priced model that beats everything cheaper. */
export function frontier(points: CostPoint[]): CostPoint[] {
  const start = top(points.filter((p) => p.free && isGeneral(p.m)));
  let best = start?.y ?? -1;
  const priced = points.filter((p) => !p.free).sort((a, b) => a.x - b.x).filter((p) => (p.y > best ? ((best = p.y), true) : false));
  return start ? [start, ...priced] : priced;
}

/** Within the budget: the best score, the cheapest general model near it (free first), and the best open-weights model. */
export function picks(points: CostPoint[], budget: number): Picks {
  const fits = points.filter((p) => p.m.usage.cost_per_1k <= budget);
  const best = top(fits);
  const near = best ? fits.filter((p) => isGeneral(p.m) && p.y >= best.y - VALUE_GAP) : [];
  const value = near.reduce<CostPoint | undefined>((a, p) => (!a || p.x < a.x || (p.x === a.x && p.y > a.y) ? p : a), undefined);
  return { best, value, open: top(fits.filter((p) => p.open)) };
}
