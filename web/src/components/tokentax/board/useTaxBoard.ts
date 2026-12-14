import { useMemo, useState } from "react";
import type { MeasureKey } from "@/lib/taxMeasures";
import type { TokenTax } from "@/lib/tokenTax";
import { fairestIn, measured, modelAverage, sortMeasured, type Measured, type TaxSort, type TaxSortKey } from "@/lib/tokenTaxStats";

export type TaxWeights = "all" | "open" | "closed";
export interface TaxFilters { query: string; lang: string; weights: TaxWeights; measure: MeasureKey }
const START: TaxFilters = { query: "", lang: "all", weights: "all", measure: "ratio" };

const mean = (v: number[]) => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0);

/** Input cost per 1,000 sentences in one language, or averaged over every language. */
export const costOf = (m: Measured, lang: string, codes: string[]) =>
  lang === "all" ? mean(codes.map((c) => m.languages[c]?.usd_per_1k ?? 0)) : m.languages[lang]?.usd_per_1k;

/** Rank by average tax, fairest first; models with the same tokenizer share a rank. */
function ranks(models: Measured[], codes: string[]) {
  const avg = models.map((m) => modelAverage(m, codes) ?? Infinity);
  return Object.fromEntries(models.map((m, i) => [m.model, 1 + avg.filter((v) => v < avg[i] - 1e-9).length]));
}

/** The board's filters, sort and open rows; picking a language sorts by it, and clearing it goes back to the average. */
export function useTaxBoard(data: TokenTax) {
  const [filters, setFilters] = useState<TaxFilters>(START);
  const [sort, setSort] = useState<TaxSort>({ key: "avg", flip: false });
  const [open, setOpen] = useState<Set<string>>(new Set());
  const codes = data.languages.map((l) => l.code);
  const all = useMemo(() => measured(data), [data]);
  const rank = useMemo(() => ranks(all, codes), [all]);
  const best = useMemo(() => Object.fromEntries(codes.map((c) => [c, fairestIn(data, c, filters.measure)])), [data, filters.measure]);
  const q = filters.query.trim().toLowerCase();
  const shown = all.filter((m) => (!q || `${m.label} ${m.org}`.toLowerCase().includes(q))
    && (filters.weights === "all" || (filters.weights === "open") === m.open_weights));
  const rows = sort.key === "cost"
    ? [...shown].sort((a, b) => ((costOf(a, filters.lang, codes) ?? Infinity) - (costOf(b, filters.lang, codes) ?? Infinity)) * (sort.flip ? -1 : 1))
    : sortMeasured(shown, sort, codes, filters.measure);
  const set = <K extends keyof TaxFilters>(key: K, value: TaxFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    if (key === "lang") setSort({ key: value === "all" ? "avg" : (`lang:${value}` as TaxSortKey), flip: false });
  };
  return {
    filters, set, sort, rows, rank, best, codes, total: all.length,
    pending: data.models.filter((m) => m.status !== "measured" || !m.languages),
    reset: () => { setFilters(START); setSort({ key: "avg", flip: false }); },
    sortBy: (k: TaxSortKey) => setSort((s) => ({ key: k, flip: s.key === k ? !s.flip : false })),
    open, toggle: (k: string) => setOpen((o) => { const n = new Set(o); if (n.has(k)) n.delete(k); else n.add(k); return n; }),
    filtered: filters.query !== "" || filters.lang !== "all" || filters.weights !== "all" || filters.measure !== "ratio",
  };
}

export type TaxBoardState = ReturnType<typeof useTaxBoard>;
