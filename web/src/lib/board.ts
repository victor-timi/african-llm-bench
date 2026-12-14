import type { GroupKey, Leaderboard, ModelResult, Score } from "@/lib/data";

export type Weights = "all" | "open" | "closed";
export type Thinking = "all" | "on" | "off";

export interface BoardFilters {
  query: string;
  lang: string;
  group: "all" | GroupKey;
  weights: Weights;
  thinking: Thinking;
}

export const NO_FILTERS: BoardFilters = { query: "", lang: "all", group: "all", weights: "all", thinking: "all" };

export const isFiltered = (f: BoardFilters): boolean =>
  f.query.trim() !== "" || f.lang !== "all" || f.group !== "all" || f.weights !== "all" || f.thinking !== "all";

/** The model's score for the chosen language and task group; all and all is the overall score. */
export function viewScore(m: ModelResult, lang: string, group: BoardFilters["group"]): Score {
  if (lang === "all") return group === "all" ? m.overall : m.groups[group] ?? null;
  return (group === "all" ? m.langs[lang] : m.cells[group]?.[lang]) ?? null;
}

export interface Column {
  key: string;
  label: string;
  score: (m: ModelResult) => Score;
}

/** One column per language, or per task group once a language is chosen. */
export function columnsFor(data: Leaderboard, f: BoardFilters, groupLabel: (g: GroupKey) => string): Column[] {
  if (f.lang === "all") {
    return data.languages.map((l) => ({ key: l.code, label: l.name, score: (m) => viewScore(m, l.code, f.group) }));
  }
  return data.groups.map((g) => ({ key: g, label: groupLabel(g), score: (m) => m.cells[g]?.[f.lang] ?? null }));
}

export function filterModels(models: ModelResult[], f: BoardFilters): ModelResult[] {
  const q = f.query.trim().toLowerCase();
  return models.filter((m) =>
    (!q || m.label.toLowerCase().includes(q) || m.org.toLowerCase().includes(q) || m.name.includes(q)) &&
    (f.weights === "all" || m.open_weights === (f.weights === "open")) &&
    (f.thinking === "all" || m.thinking === (f.thinking === "on")));
}

export type SortKey = "score" | "cost" | "noAnswer" | `col:${string}`;
export interface Sort { key: SortKey; flip: boolean }

/** Larger is better for every key, so cost and no-answer are negated; `flip` reverses. Missing scores always sink. */
function value(m: ModelResult, key: SortKey, f: BoardFilters, columns: Column[]): number | null {
  if (key === "score") return viewScore(m, f.lang, f.group)?.score ?? null;
  if (key === "cost") return -m.usage.cost_per_1k;
  if (key === "noAnswer") return -m.usage.no_answer_pct;
  const col = columns.find((c) => `col:${c.key}` === key);
  return col?.score(m)?.score ?? null;
}

export function sortModels(models: ModelResult[], sort: Sort, f: BoardFilters, columns: Column[]): ModelResult[] {
  return [...models].sort((a, b) => {
    const va = value(a, sort.key, f, columns);
    const vb = value(b, sort.key, f, columns);
    if (va === null || vb === null) return va === null ? (vb === null ? 0 : 1) : -1;
    return sort.flip ? va - vb : vb - va;
  });
}
