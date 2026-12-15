import { copy } from "@/copy/en";
import { Segmented } from "@/components/ui/Segmented";
import { FilterShell } from "@/components/leaderboard/FilterShell";
import { Select } from "@/components/ui/Select";
import type { TaxBoardState, TaxWeights } from "@/components/tokentax/board/useTaxBoard";
import { MEASURE_KEYS, MEASURES, type MeasureKey } from "@/lib/taxMeasures";

const b = copy.board;

/** Search, measure and weights for the token tax board (the language is picked in the chips above), in the same pinned bar as the Text leaderboard. */
export function TaxFilterBar({ board }: { board: TaxBoardState }) {
  const { filters, set } = board;
  const weights: { key: TaxWeights; label: string }[] = [{ key: "all", label: b.any }, { key: "open", label: copy.board.openShort }, { key: "closed", label: copy.board.closedShort }];
  return (
    <FilterShell query={filters.query} onQuery={(v) => set("query", v)} shown={board.rows.length} total={board.total} filtered={board.filtered} reset={board.reset}>
      <Select<MeasureKey> label={copy.tokenTax.measure} value={filters.measure} options={MEASURE_KEYS.map((k) => ({ key: k, label: MEASURES[k].label }))} onChange={(v) => set("measure", v)} />
      <Segmented showLabel icon="open" label={b.weights} options={weights} value={filters.weights} onChange={(v) => set("weights", v)} />
    </FilterShell>
  );
}
