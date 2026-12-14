import type { ReactNode } from "react";
import { motion } from "motion/react";
import { PickIcon, type PickKind } from "@/components/ui/PickIcon";

export interface SpotBar { key: string; label: string; text: string; /** Bar height, 0 to 100. */ pct: number }

interface Props {
  rank: number;
  kind: PickKind;
  eyebrow: string;
  title: string;
  sub: string;
  figure: ReactNode;
  bars: SpotBar[];
  barsLabel: string;
}

/** One headline in a hero scoreboard: eyebrow, name and a line under it, the big figure, and a bar per item that rises into view. */
export function SpotlightCard({ rank, kind, eyebrow, title, sub, figure, bars, barsLabel }: Props) {
  return (
    <article className="flex h-full min-w-0 flex-col gap-5 rounded-[20px] bg-surface p-5 shadow-card sm:p-6">
      <div className="flex items-center gap-3">
        <PickIcon kind={kind} on={rank === 1} />
        <span className="label">{`0${rank}`} · {eyebrow}</span>
      </div>
      <div className="flex items-end justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="title text-fg">{title}</h3>
          <p className="text-sm text-fg-muted">{sub}</p>
        </div>
        <span className="numeral numeral-md flex-none text-fg">{figure}</span>
      </div>
      <ul className="grid flex-1 gap-2" style={{ gridTemplateColumns: `repeat(${Math.max(bars.length, 1)}, minmax(0, 1fr))` }} aria-label={barsLabel}>
        {bars.map((b, i) => (
          <li key={b.key} className="flex min-w-0 flex-col gap-1.5">
            <span className="figure text-sm text-fg">{b.text}</span>
            <span className="relative min-h-16 flex-1 overflow-hidden rounded-md bg-raised" title={b.label}>
              <motion.span className={`absolute inset-x-0 bottom-0 rounded-md ${rank === 1 ? "bg-accent-fill" : "bg-accent-wash"}`}
                initial={{ height: 0 }} whileInView={{ height: `${Math.min(Math.max(b.pct, 0), 100)}%` }} viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: [0.2, 0.7, 0.2, 1] }} />
            </span>
            <span className="text-sm font-semibold text-fg-muted uppercase">{b.key}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
