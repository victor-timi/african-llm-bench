import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { copy, fill } from "@/copy/en";
import { Dots } from "@/components/text/Dots";
import { useCycle } from "@/components/text/useCycle";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { formatDate } from "@/lib/format";

interface Update { kind: string; date: string; text: string }

const CLOCK = "M8 4.5V8l2.2 1.4M8 13.5a5.5 5.5 0 100-11 5.5 5.5 0 000 11z";

/** The latest updates as one slim line, one at a time, with dots to pick any of them. */
export function UpdatesTicker({ updates }: { updates: Update[] }) {
  const [held, setHeld] = useState(false);
  const [index, setIndex] = useCycle(updates.length, 7000, held);
  const u = updates[index];
  return (
    <MotionRoot>
      <aside aria-label={copy.updates.title} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}
        className="flex min-w-0 flex-1 items-center gap-3">
        <svg viewBox="0 0 16 16" className="size-4 flex-none text-accent" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" aria-hidden="true"><path d={CLOCK} /></svg>
        {u ? (
          <div className="relative grid min-w-0 flex-1" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={index} className="col-start-1 row-start-1 text-sm leading-snug"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35 }}>
                <span className="font-semibold text-accent">{u.kind}</span>
                <span className="text-fg-faint"> · {formatDate(u.date)}</span>
                <span className="text-fg"> {u.text}</span>
              </motion.p>
            </AnimatePresence>
          </div>
        ) : <p className="flex-1 text-sm font-medium">{copy.updates.empty}</p>}
        {updates.length > 1 ? (
          <Dots labels={updates.map((_, i) => fill(copy.updates.pick, { n: i + 1, total: updates.length }))} index={index} onPick={(i) => { setIndex(i); setHeld(true); }} />
        ) : null}
      </aside>
    </MotionRoot>
  );
}
