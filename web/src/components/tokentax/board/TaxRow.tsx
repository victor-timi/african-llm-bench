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

const ease = [0.2, 0.7, 0.2, 1] as const;
const cell = "fx border-y border-transparent px-2 py-3 align-top md:px-3 md:py-5 text-fg group-hover:bg-sunken";

/** One model's row and its detail panel; clicking anywhere on the row that is not a control opens the panel. */
export function TaxRow({ data, m, board }: { data: TokenTax; m: Measured; board: TaxBoardState }) {
  const { sort, codes, filters, best } = board;
  const open = board.open.has(m.model);
  const avgText = (x: Measured) => { const v = modelAverage(x, codes, filters.measure); return v === null ? "–" : MEASURES[filters.measure].format(v); };
  const onRow = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("button, a, input, [data-tip]")) board.toggle(m.model); };
  const hot = (key: string) => (sort.key === key ? "bg-[color-mix(in_oklab,var(--color-accent-fill)_14%,var(--color-surface))]" : "bg-surface");
  return (
    <>
      <motion.tr layout="position" onClick={onRow} className="lift-row group cursor-pointer"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ layout: { duration: 0.45, ease }, duration: 0.25 }}>
        <td className="fx sticky left-0 z-1 rounded-l-[var(--radius-card)] border-y border-l border-transparent bg-surface py-3 pr-2 pl-3 align-top group-hover:bg-sunken md:py-5 md:pr-3 md:pl-4">
          <TaxModelName m={m} rank={board.rank[m.model]} open={open} onToggle={() => board.toggle(m.model)} />
        </td>
        {data.languages.map((l) => (
          <td key={l.code} className={`${cell} ${hot(`lang:${l.code}`)}`}>
            <TaxChip value={valueOf(m, l.code, filters.measure)} measure={filters.measure} crown={best[l.code]?.includes(m.model) ? fill(copy.tokenTax.fairestIn, { lang: l.name }) : undefined} />
          </td>
        ))}
        <td className={`${cell} ${hot("avg")}`}><span className="figure text-2xl md:text-3xl">{avgText(m)}</span></td>
        <td className={`${cell} ${hot("cost")} rounded-r-[var(--radius-card)] border-r pr-4 tabular-nums`}><CostValue v={costOf(m, filters.lang, codes)} /></td>
      </motion.tr>
      <tr aria-hidden={!open}>
        <td colSpan={data.languages.length + 3} className="p-0">
          <AnimatePresence initial={false}>
            {open ? (
              <motion.div key="detail" className="sticky left-0 w-[100cqw] overflow-hidden"
                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                <TaxDetail data={data} m={m} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </td>
      </tr>
    </>
  );
}
