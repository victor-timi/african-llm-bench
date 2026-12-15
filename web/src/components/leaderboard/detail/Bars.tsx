import { copy, fill } from "@/copy/en";
import { Crown } from "@/components/ui/Crown";
import { Meter } from "@/components/ui/Meter";
import { ScoreText } from "@/components/leaderboard/ScoreText";
import type { Score } from "@/lib/data";

export interface BarItem {
  key: string;
  label: string;
  score: Score;
  /** Every tested model's score here, for the board average tick and the rank. */
  field: number[];
}

const d = copy.detail;
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** One score per row: name, bar with the board average as a tick, figure, and the model's place among all tested models. */
export function Bars({ items }: { items: BarItem[] }) {
  const top = Math.max(...items.map((i) => i.score?.score ?? -1));
  const tops = items.filter((x) => x.score?.score === top).length;
  return (
    <div className="flex flex-col gap-1">
      <ul>
        {items.map((i) => {
          const v = i.score?.score ?? null;
          const best = v !== null && v === top && tops === 1;
          const avg = mean(i.field);
          const rank = v === null ? null : i.field.filter((x) => x > v).length + 1;
          return (
            <li key={i.key} className="grid h-11 grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_4.5rem_2.75rem] items-center gap-3">
              <span className="leading-tight text-fg">{i.label}</span>
              <span className="relative flex items-center">
                <Meter value={v ?? 0} className="w-full" />
                {avg !== null ? <span aria-hidden="true" className="absolute top-1/2 h-3.5 w-0.5 -translate-1/2 rounded-full bg-fg/70" style={{ left: `${avg}%` }} /> : null}
              </span>
              <span className="flex items-center justify-start gap-1 tabular-nums text-fg">
                {best ? <Crown label={d.strongest} /> : null}
                <ScoreText score={i.score} className={best ? "font-semibold" : ""} />
              </span>
              <span className="text-left text-sm tabular-nums text-fg-muted" title={rank ? fill(d.rankTip, { n: rank, total: i.field.length, area: i.label }) : undefined}>
                {rank ? fill(d.rankIn, { n: rank }) : "–"}
              </span>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center gap-2 text-sm text-fg-muted">
        <span aria-hidden="true" className="h-3.5 w-0.5 rounded-full bg-fg/70" />{d.average}
      </p>
    </div>
  );
}
