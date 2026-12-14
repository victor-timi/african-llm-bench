import { AnimatePresence, motion } from "motion/react";
import { copy } from "@/copy/en";
import { costLabel } from "@/lib/costLabel";
import type { Highlight } from "@/lib/highlights";
import { CountUp } from "@/components/ui/CountUp";
import { PickIcon, type PickKind } from "@/components/ui/PickIcon";

const KIND: Record<Highlight["lens"], PickKind> = { top: "best", open: "open", value: "value", reasoning: "reasoning", understanding: "understanding" };

/** One "best in" answer as a tile: icon, short label, model with maker and cost, and its score; the model cross-fades and the score rolls when the language changes. */
export function LensTile({ h }: { h: Highlight }) {
  return (
    <div className="flex min-h-24 min-w-0 items-center gap-3 rounded-[14px] bg-raised px-4 py-3">
      <PickIcon kind={KIND[h.lens]} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="label text-fg-faint">{copy.text.lens[h.lens]}</span>
        <div className="grid">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={h.model.name} className="col-start-1 row-start-1 flex min-w-0 flex-col"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
              <span className="font-semibold text-fg">{h.label}</span>
              <span className="text-sm text-fg-muted">{h.org} · {costLabel(h.model)}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <CountUp value={h.score} decimals={1} className="numeral numeral-sm flex-none text-fg" />
    </div>
  );
}
