import { copy } from "@/copy/en";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { FilterShell } from "@/components/leaderboard/FilterShell";
import { isFiltered, type BoardFilters, type Thinking, type Weights } from "@/lib/board";
import type { GroupKey, Leaderboard } from "@/lib/data";

interface Props {
  data: Leaderboard;
  filters: BoardFilters;
  set: <K extends keyof BoardFilters>(key: K, value: BoardFilters[K]) => void;
  reset: () => void;
  shown: number;
}

const b = copy.board;

/** Search and filters for the Text leaderboard, pinned under the header while the table scrolls. */
export function FilterBar({ data, filters, set, reset, shown }: Props) {
  const langs = [{ key: "all", label: b.allLanguages }, ...data.languages.map((l) => ({ key: l.code, label: l.name }))];
  const groups = [{ key: "all" as const, label: copy.groups.all }, ...data.groups.map((g) => ({ key: g, label: copy.groups[g] }))];
  const weights: { key: Weights; label: string }[] = [{ key: "all", label: b.any }, { key: "open", label: copy.board.openShort }, { key: "closed", label: copy.board.closedShort }];
  const thinking: { key: Thinking; label: string }[] = [{ key: "all", label: b.any }, { key: "on", label: b.thinkingOn }, { key: "off", label: b.thinkingOff }];
  return (
    <FilterShell query={filters.query} onQuery={(v) => set("query", v)} shown={shown} total={data.models.length} filtered={isFiltered(filters)} reset={reset}>
      <Select label={b.language} value={filters.lang} options={langs} onChange={(v) => set("lang", v)} />
      <Select<"all" | GroupKey> label={b.group} value={filters.group} options={groups} onChange={(v) => set("group", v)} />
      <Segmented showLabel icon="open" label={b.weights} options={weights} value={filters.weights} onChange={(v) => set("weights", v)} />
      <Segmented showLabel icon="think" label={b.thinking} options={thinking} value={filters.thinking} onChange={(v) => set("thinking", v)} />
    </FilterShell>
  );
}
