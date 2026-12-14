import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/Badge";
import { copy, fill } from "@/copy/en";
import { slotColour, type ModelResult } from "@/lib/data";

/** Fired when the tray opens or closes, so other corner cards can stay out of its way. */
export const TRAY_EVENT = "albench:compare-tray";

interface Props {
  picked: { m: ModelResult; slot: number }[];
  max: number;
  onRemove: (name: string) => void;
  onClear: () => void;
  onCompare: () => void;
}

const CloseIcon = () => (
  <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
);

/** The floating bar of models picked to compare, the same height for one pick or five; a badge says how many are picked, and Compare is disabled until two are. */
export function CompareTray({ picked, max, onRemove, onClear, onCompare }: Props) {
  const shown = picked.length > 0;
  useEffect(() => { window.dispatchEvent(new CustomEvent(TRAY_EVENT, { detail: shown })); }, [shown]);
  return (
    <AnimatePresence>
      {picked.length ? (
        <motion.div role="region" aria-label={copy.board.tray}
          className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-3xl flex-col gap-4 rounded-[26px] bg-glass p-4 shadow-[var(--shadow-float)] backdrop-blur-xl backdrop-saturate-150 sm:bottom-6"
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}>
          <div className="flex items-center justify-between">
            <Badge tone={picked.length < 2 ? "gold" : "ok"} icon={picked.length < 2 ? "plus" : "list"}>
              {picked.length < 2 ? copy.board.pickMore : fill(copy.board.picked, { n: picked.length, max })}
            </Badge>
            <button type="button" onClick={onClear} aria-label={copy.board.closeTray}
              className="fx grid size-9 flex-none place-items-center rounded-full bg-surface text-fg-muted shadow-card hover:bg-raised hover:text-fg">
              <CloseIcon />
            </button>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ul className="-m-1.5 flex h-[100px] min-w-0 flex-1 flex-wrap content-start gap-2 overflow-y-auto p-1.5">
              <AnimatePresence initial={false}>
                {picked.map(({ m, slot }) => (
                  <motion.li key={m.name} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                    className="flex min-h-10 items-center gap-2 rounded-full bg-surface py-1 pr-1 pl-3 text-sm font-medium text-fg shadow-card">
                    <span className="size-2.5 flex-none rounded-full" style={{ background: slotColour(slot) }} aria-hidden="true" />
                    {m.label}
                    <button type="button" onClick={() => onRemove(m.name)} aria-label={fill(copy.board.remove, { model: m.label })}
                      className="fx grid size-8 flex-none place-items-center rounded-full text-fg-muted hover:bg-raised hover:text-fg">
                      <CloseIcon />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <button type="button" onClick={onCompare} disabled={picked.length < 2}
              className="fx h-11 w-full flex-none rounded-full bg-accent-fill px-6 text-sm font-semibold text-on-accent outline-none hover:bg-accent-hover focus-visible:ring-2 focus-visible:ring-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent-fill sm:w-auto">
              {copy.board.compare}
            </button>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
