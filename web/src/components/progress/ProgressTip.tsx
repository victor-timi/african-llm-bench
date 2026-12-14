import { copy, fill } from "@/copy/en";
import type { Series } from "@/components/progress/ProgressPlot";
import type { SeriesRow } from "@/lib/changes";

interface Props { rows: SeriesRow[]; run: number; series: Series[]; focus?: string; date: string; left: number; width: number }

const num = (v: unknown) => (typeof v === "number" ? v : undefined);

/** The picked models (and the hovered line) at one run, highest first, with the change since the run before. */
export function ProgressTip({ rows, run, series, focus, date, left, width }: Props) {
  const shown = series.filter((s) => s.colour || s.name === focus)
    .map((s) => ({ s, v: num(rows[run]?.[s.name]), was: run > 0 ? num(rows[run - 1]?.[s.name]) : undefined }))
    .filter((e) => e.v !== undefined).sort((a, b) => (b.v as number) - (a.v as number));
  if (!shown.length) return null;
  const flip = left > width / 2;
  return (
    <div className="fade-in pointer-events-none absolute top-2 z-10 min-w-60 rounded-xl bg-surface px-3.5 py-3 text-sm shadow-[var(--shadow-float)]"
      style={flip ? { right: width - left + 14 } : { left: left + 14 }}>
      <p className="mb-2 font-semibold text-fg">{date}</p>
      <ul className="flex flex-col gap-1.5">
        {shown.map(({ s, v, was }) => {
          const d = was === undefined ? undefined : (v as number) - was;
          return (
            <li key={s.name} className={`flex items-center justify-between gap-4 ${s.name === focus ? "font-semibold" : ""}`}>
              <span className="flex items-center gap-2 text-fg-muted">
                <span className="size-2.5 rounded-full" style={{ background: s.colour ?? "var(--color-fg)" }} aria-hidden="true" />
                {s.label}
              </span>
              <span className="flex items-center gap-2">
                {d !== undefined && Math.abs(d) >= 0.05 ? (
                  <span className={d > 0 ? "text-ok" : "text-bad"}>{fill(d > 0 ? copy.progress.gain : copy.progress.loss, { n: Math.abs(d).toFixed(1) })}</span>
                ) : null}
                <span className="figure text-fg">{(v as number).toFixed(1)}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
