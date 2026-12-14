import type { ReactNode } from "react";
import { CountUp } from "@/components/ui/CountUp";
import { MotionRoot } from "@/components/ui/MotionRoot";

export interface HeroFigure { label: string; value: number; decimals?: number }

interface Props { label: string; figuresTitle: string; figures: HeroFigure[]; children: ReactNode }

/** A section hero's scoreboard: its spotlight cards side by side, then the run's figures in a card of their own. */
export function HeroScoreboard({ label, figuresTitle, figures, children }: Props) {
  return (
    <MotionRoot>
      <section aria-label={label} className="grid gap-4 lg:grid-cols-[1fr_1fr_18rem]">
        {children}
        <div className="flex flex-col rounded-[20px] bg-raised p-5 sm:p-6">
          <span className="label">{figuresTitle}</span>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 lg:grid-cols-1">
            {figures.map((f) => (
              <div key={f.label} className="flex items-baseline justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
                <dt className="text-sm font-medium text-fg-muted">{f.label}</dt>
                <dd><CountUp value={f.value} decimals={f.decimals ?? 0} className="figure text-2xl text-fg" /></dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </MotionRoot>
  );
}
