import { NoMatchPanel } from "@/components/leaderboard/NoMatchPanel";
import { ModelHead } from "@/components/ui/ModelHead";
import { AnimatePresence, LayoutGroup } from "motion/react";
import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { SortHeader } from "@/components/leaderboard/SortHeader";
import { LanguageChips } from "@/components/ui/LanguageChips";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { Select } from "@/components/ui/Select";
import { PendingBand } from "@/components/tokentax/PendingBand";
import { UnitBadge } from "@/components/tokentax/TaxBadges";
import { TaxCard } from "@/components/tokentax/board/TaxCard";
import { TaxFilterBar } from "@/components/tokentax/board/TaxFilterBar";
import { TaxRow } from "@/components/tokentax/board/TaxRow";
import { useTaxBoard } from "@/components/tokentax/board/useTaxBoard";
import type { TokenTax } from "@/lib/tokenTax";
import type { TaxSortKey } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;

/** The token tax board: language chips, pinned filters, the sortable heat-chip table with detail rows, cards on phones, and the models not counted yet. */
export function TaxBoard({ data, base }: { data: TokenTax; base: string }) {
  const board = useTaxBoard(data);
  const { rows, sort, sortBy, filters } = board;
  const langName = data.languages.find((l) => l.code === filters.lang)?.name;
  const costLabel = langName ? fill(t.costIn, { lang: langName }) : t.cost;
  const sorts: { key: TaxSortKey; label: string }[] = [
    { key: "avg", label: t.average },
    ...data.languages.map((l) => ({ key: `lang:${l.code}` as TaxSortKey, label: l.name })),
    { key: "cost", label: copy.table.cost },
  ];
  const options = [{ code: "all", name: t.board.allLanguages }, ...data.languages];
  return (
    <MotionRoot>
      <div className="flex flex-col gap-4">
        <div className="card p-4"><LanguageChips options={options} value={filters.lang} onPick={(c) => board.set("lang", c)} label={t.language} /></div>
        <TaxFilterBar data={data} board={board} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex min-w-0 flex-wrap items-center gap-2"><UnitBadge measure={filters.measure} />{t.measureNotes[filters.measure].split(" · ").map((n) => <Badge key={n} tone="neutral" icon="list">{n}</Badge>)}<Badge tone="neutral" icon="coin">{t.board.costNote}</Badge></span>
          <a href={`${base}data/token-tax.csv`} download className="fx flex h-10 flex-none items-center gap-2 rounded-full bg-raised px-4 text-sm font-semibold text-fg hover:bg-raised-2">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10" /></svg>
            {t.board.csv}
          </a>
        </div>
        {rows.length ? (
          <>
            <div className="flex flex-col gap-3 md:hidden">
              <div className="flex items-center justify-end gap-3">
                <span className="label" aria-hidden="true">{copy.board.sort}</span>
                <Select<TaxSortKey> label={copy.board.sort} value={sort.key} options={sorts} onChange={(k) => { if (k !== sort.key) sortBy(k); }} />
              </div>
              <ul className="flex flex-col gap-3">
                <LayoutGroup><AnimatePresence initial={false}>
                  {rows.map((m) => <TaxCard key={m.model} data={data} m={m} board={board} costLabel={costLabel} />)}
                </AnimatePresence></LayoutGroup>
              </ul>
            </div>
            <div className="@container hidden overflow-x-auto md:block">
              <table className="w-full min-w-[980px] table-fixed border-separate border-spacing-y-2 text-left text-base">
                <colgroup><col className="w-[22rem]" />{data.languages.map((l) => <col key={l.code} />)}<col className="w-40" /><col className="w-52" /></colgroup>
                <thead className="table-head">
                  <tr>
                    <ModelHead count={rows.length} />
                    {data.languages.map((l) => <SortHeader key={l.code} code={l.code} label={l.name} k={`lang:${l.code}` as TaxSortKey} sort={sort} onSort={sortBy} />)}
                    <SortHeader lead label={t.average} k={"avg" as TaxSortKey} sort={sort} onSort={sortBy} />
                    <SortHeader label={t.board.costHead} k={"cost" as TaxSortKey} sort={sort} onSort={sortBy} />
                  </tr>
                </thead>
                <tbody>
                  <LayoutGroup><AnimatePresence initial={false}>
                    {rows.map((m) => <TaxRow key={m.model} data={data} m={m} board={board} />)}
                  </AnimatePresence></LayoutGroup>
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <NoMatchPanel onReset={board.reset} />
        )}
        <PendingBand models={board.pending} />
        <span><Badge tone="neutral" icon="slash">{t.pidgin}</Badge></span>
      </div>
    </MotionRoot>
  );
}
