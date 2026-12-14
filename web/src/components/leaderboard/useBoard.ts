import { useMemo, useState } from "react";
import { copy } from "@/copy/en";
import { usePicked } from "@/components/ui/usePicked";
import { useIsPhone } from "@/components/ui/useIsPhone";
import { columnsFor, filterModels, NO_FILTERS, sortModels, type BoardFilters, type Sort, type SortKey } from "@/lib/board";
import { COMPARE_SLOTS, COMPARE_SLOTS_WIDE, type Leaderboard } from "@/lib/data";

/** Filters, sort, open rows and compare picks for the leaderboard, with the rows they produce. */
export function useBoard(data: Leaderboard) {
  const [filters, setFilters] = useState<BoardFilters>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>({ key: "score", flip: false });
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const compare = usePicked([], useIsPhone() ? COMPARE_SLOTS : COMPARE_SLOTS_WIDE);

  const columns = useMemo(() => columnsFor(data, filters, (g) => copy.groups[g]), [data, filters]);
  const rows = useMemo(() => sortModels(filterModels(data.models, filters), sort, filters, columns), [data, filters, sort, columns]);

  const set = <K extends keyof BoardFilters>(key: K, value: BoardFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
    if ((key === "lang" || key === "group") && sort.key.startsWith("col:")) setSort({ key: "score", flip: false });
  };
  const reset = () => { setFilters(NO_FILTERS); setSort({ key: "score", flip: false }); };
  const sortBy = (key: SortKey) => setSort((s) => (s.key === key ? { key, flip: !s.flip } : { key, flip: false }));
  const toggleOpen = (name: string) => setOpen((o) => {
    const next = new Set(o);
    if (next.has(name)) next.delete(name); else next.add(name);
    return next;
  });

  return { filters, set, reset, sort, sortBy, open, toggleOpen, compare, columns, rows };
}
