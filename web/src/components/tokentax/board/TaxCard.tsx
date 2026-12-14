import { AnimatePresence, motion } from "motion/react";
import type { MouseEvent } from "react";
import { copy, fill } from "@/copy/en";
import { TaxChip } from "@/components/tokentax/TaxChip";
import { CostValue } from "@/components/tokentax/TaxBadges";
import { TaxDetail } from "@/components/tokentax/board/TaxDetail";
import { TaxModelName } from "@/components/tokentax/board/TaxModelName";
import { costOf, type TaxBoardState } from "@/components/tokentax/board/useTaxBoard";
import type { TokenTax } from "@/lib/tokenTax";
import { MEASURES } from "@/lib/taxMeasures";
import { modelAverage, valueOf, type Measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;
const ease = [0.2, 0.7, 0.2, 1] as const;

/** One model as a card on phones: rank, name and average on top, a chip per language and the cost below, the detail opening inside. */
export function TaxCard({ data, m, board, costLabel }: { data: TokenTax; m: Measured; board: TaxBoardState; costLabel: string }) {
  const { codes, best, filters } = board;
  const open = board.open.has(m.model);
  const avgText = (x: Measured) => { const v = modelAverage(x, codes, filters.measure); return v === null ? "–" : MEASURES[filters.measure].format(v); };
  const onCard = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("button, a, input, [data-tip]")) board.toggle(m.model); };
  return (
    <motion.li layout="position" onClick={onCard} className="flex cursor-pointer flex-col gap-4 rounded-(--radius-card) bg-surface p-4 shadow-card"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ layout: { duration: 0.45, ease }, duration: 0.25 }}>
      <TaxModelName m={m} rank={board.rank[m.model]} open={open} onToggle={() => board.toggle(m.model)} />
      <div className="flex items-end justify-between gap-3 border-t border-line pt-3">
        <span className="label">{t.average}</span>
        <span className="figure text-3xl text-fg">{avgText(m)}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {data.languages.map((l) => (
          <div key={l.code} className="flex items-center justify-between gap-2">
            <span className="font-mono text-sm text-fg-muted uppercase">{l.code}</span>
            <TaxChip value={valueOf(m, l.code, filters.measure)} measure={filters.measure} crown={best[l.code]?.includes(m.model) ? fill(t.fairestIn, { lang: l.name }) : undefined} />
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-3 text-sm">
        <span className="text-fg-muted">{costLabel}</span>
        <span className="font-semibold tabular-nums text-fg"><CostValue v={costOf(m, filters.lang, codes)} /></span>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div key="detail" className="-mx-4 overflow-hidden px-0" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
            <TaxDetail data={data} m={m} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}
