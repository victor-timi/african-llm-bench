import { copy } from "@/copy/en";
import { Segmented } from "@/components/ui/Segmented";
import { FilterShell } from "@/components/leaderboard/FilterShell";
import { Select } from "@/components/ui/Select";
import type { TaxBoardState, TaxWeights } from "@/components/tokentax/board/useTaxBoard";
import { MEASURE_KEYS, MEASURES, type MeasureKey } from "@/lib/taxMeasures";
import type { TokenTax } from "@/lib/tokenTax";

const b = copy.board;

/** Search, measure, language and weights for the token tax board, in the same pinned bar as the Text leaderboard. */
export function TaxFilterBar({ data, board }: { data: TokenTax; board: TaxBoardState }) {
  const { filters, set } = board;
  const langs = [{ key: "all", label: copy.tokenTax.board.allLanguages }, ...data.languages.map((l) => ({ key: l.code, label: l.name }))];
  const weights: { key: TaxWeights; label: string }[] = [{ key: "all", label: b.any }, { key: "open", label: copy.board.openShort }, { key: "closed", label: copy.board.closedShort }];
  return (
    <FilterShell query={filters.query} onQuery={(v) => set("query", v)} shown={board.rows.length} total={board.total} filtered={board.filtered} reset={board.reset}>
      <Select<MeasureKey> label={copy.tokenTax.measure} value={filters.measure} options={MEASURE_KEYS.map((k) => ({ key: k, label: MEASURES[k].label }))} onChange={(v) => set("measure", v)} />
      <Select label={b.language} value={filters.lang} options={langs} onChange={(v) => set("lang", v)} />
      <Segmented showLabel icon="open" label={b.weights} options={weights} value={filters.weights} onChange={(v) => set("weights", v)} />
    </FilterShell>
  );
}
