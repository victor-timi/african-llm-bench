import { useState, type PointerEvent } from "react";
import { useWidth } from "@/components/charts/useWidth";
import { ProgressTip } from "@/components/progress/ProgressTip";
import type { SeriesRow } from "@/lib/changes";
import { dateLabel, lastTwo, scoreDomain, spread } from "@/lib/progressLayout";

export interface Series { name: string; label: string; colour?: string }

interface Props {
  rows: SeriesRow[];
  series: Series[];
  height: number;
  focus?: string;
  onFocus: (name?: string) => void;
}

const M = { top: 18, bottom: 36, left: 44 };

/** Every model's score at every run: picked models in colour with names at their ends, the rest as grey lines that light up on hover. */
export function ProgressPlot({ rows, series, height, focus, onFocus }: Props) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [run, setRun] = useState<number>();
  const w = Math.max(width, 280);
  const labels = w >= 640;
  const longest = Math.max(0, ...series.filter((x) => x.colour || x.name === focus).map((x) => x.label.length));
  const right = labels ? Math.min(280, 56 + longest * 7.4 + 40) : 20;
  const [lo, hi] = scoreDomain(rows, series.map((s) => s.name));
  const n = rows.length;
  const x = (i: number) => (n < 2 ? (M.left + w - right) / 2 : M.left + (i / (n - 1)) * (w - M.left - right));
  const y = (v: number) => M.top + (1 - (v - lo) / (hi - lo)) * (height - M.top - M.bottom);
  const fmt = dateLabel(rows);
  const ticks = Array.from({ length: (hi - lo) / 10 + 1 }, (_, i) => lo + i * 10);
  const path = (name: string) => rows.map((r, i) => (typeof r[name] === "number" ? `${x(i)} ${y(r[name] as number)}` : null))
    .reduce<string>((d, p, i, all) => (p === null ? d : `${d}${i && all[i - 1] !== null ? "L" : "M"}${p}`), "");
  const picked = series.filter((s) => s.colour);
  const grey = series.filter((s) => !s.colour);
  const ends = picked.concat(focus && !picked.some((s) => s.name === focus) ? series.filter((s) => s.name === focus) : [])
    .map((s) => ({ s, ...lastTwo(rows, s.name) })).filter((e) => e.last !== undefined);
  const endY = spread(ends.map((e) => y(e.last as number)), 18, M.top + 6, height - M.bottom);

  const move = (e: PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - box.left, py = e.clientY - box.top;
    const i = n < 2 ? 0 : Math.max(0, Math.min(n - 1, Math.round(((px - M.left) / (w - M.left - right)) * (n - 1))));
    setRun(i);
    const near = series.map((s) => ({ s, d: typeof rows[i]?.[s.name] === "number" ? Math.abs(y(rows[i][s.name] as number) - py) : Infinity }))
      .sort((a, b) => a.d - b.d)[0];
    onFocus(near && near.d < 14 ? near.s.name : undefined);
  };
  const dim = (name: string) => (focus && focus !== name ? 0.22 : 1);

  return (
    <div ref={ref} className="relative h-full w-full">
      <svg width={w} height={height} className="block overflow-visible" onPointerMove={move} onPointerLeave={() => { setRun(undefined); onFocus(undefined); }} aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={w - right} y1={y(t)} y2={y(t)} className="stroke-line" />
            <text x={M.left - 10} y={y(t) + 4} textAnchor="end" className="cost-tick">{t}</text>
          </g>
        ))}
        {rows.map((r, i) => <text key={String(r.date)} x={x(i)} y={height - 10} textAnchor="middle" className="cost-tick">{fmt(String(r.date))}</text>)}
        {run !== undefined ? <line x1={x(run)} x2={x(run)} y1={M.top} y2={height - M.bottom} className="stroke-line-strong" strokeDasharray="3 4" /> : null}
        {grey.map((s) => (
          <path key={s.name} d={path(s.name)} fill="none" className={`progress-line ${focus === s.name ? "stroke-fg" : "stroke-raised-2"}`}
            strokeWidth={focus === s.name ? 2.5 : 1.5} style={{ opacity: focus === s.name ? 1 : focus ? 0.5 : 1 }} />
        ))}
        {picked.map((s) => (
          <g key={s.name} className="progress-line" style={{ opacity: dim(s.name) }}>
            <path d={path(s.name)} fill="none" stroke={s.colour} strokeWidth={focus === s.name ? 3.5 : 2.5} strokeLinejoin="round" />
            {rows.map((r, i) => (typeof r[s.name] === "number" ? (
              <circle key={i} cx={x(i)} cy={y(r[s.name] as number)} r={run === i ? 6 : 4} fill={s.colour} className="stroke-surface" strokeWidth={2} />
            ) : null))}
          </g>
        ))}
        {labels ? ends.map((e, k) => (
          <g key={e.s.name} className="progress-line" style={{ opacity: dim(e.s.name) }}>
            <line x1={x(e.index) + 8} x2={w - right + 14} y1={y(e.last as number)} y2={endY[k]} className="stroke-line" />
            <circle cx={w - right + 22} cy={endY[k]} r={4} fill={e.s.colour ?? "var(--color-fg)"} />
            <text x={w - right + 32} y={endY[k] + 4} className="cost-label">{e.s.label}<tspan className="progress-end-score" dx={6}>{(e.last as number).toFixed(1)}</tspan></text>
          </g>
        )) : null}
      </svg>
      {run !== undefined ? <ProgressTip rows={rows} run={run} series={series} focus={focus} date={fmt(String(rows[run]?.date))} left={x(run)} width={w} /> : null}
    </div>
  );
}
