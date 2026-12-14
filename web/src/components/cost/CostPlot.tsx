import { copy, fill } from "@/copy/en";
import { useWidth } from "@/components/charts/useWidth";
import { COST_FLOOR, type CostPoint } from "@/lib/costPicks";
import { formatUsd } from "@/lib/format";

const M = { top: 20, right: 28, bottom: 48, left: 52 };
/** Width of the free strip left of the priced axis, and the gap after it. */
const STRIP = 76;
const STRIP_GAP = 32;
const X_TICKS = [0.01, 0.1, 1, 10];
export const OPEN = "var(--color-series-1)";
export const CLOSED = "var(--color-series-2)";

interface Props {
  points: CostPoint[];
  line: CostPoint[];
  budget: number;
  active?: string;
  /** True while the pointer or focus is on a point; only then do the others fade. */
  hovering: boolean;
  height: number;
  onHover: (name?: string) => void;
  onSelect: (name: string) => void;
}

export interface Place { dx: number; dy: number; anchor: "start" | "end" }

/** Each label tries right-above, right-below, left-above, left-below and takes the first spot clear of the labels already placed and of the plot edge. */
function placeLabels(labelled: CostPoint[], x: (p: CostPoint) => number, y: (v: number) => number, right: number): Map<string, Place> {
  const placed: { l: number; r: number; t: number; b: number }[] = [];
  const out = new Map<string, Place>();
  const spots: Place[] = [{ dx: 14, dy: -12, anchor: "start" }, { dx: 14, dy: 24, anchor: "start" }, { dx: -14, dy: -12, anchor: "end" }, { dx: -14, dy: 24, anchor: "end" }];
  for (const p of [...labelled].sort((a, b) => b.y - a.y)) {
    const px = x(p), py = y(p.y), w = p.m.label.length * 7.2;
    const box = (s: Place) => { const l = s.anchor === "start" ? px + s.dx : px + s.dx - w; return { l, r: l + w, t: py + s.dy - 13, b: py + s.dy + 3 }; };
    const fits = (s: Place) => { const bx = box(s); return bx.l >= 0 && bx.r <= right && placed.every((o) => bx.r < o.l || bx.l > o.r || bx.b < o.t || bx.t > o.b); };
    const spot = spots.find(fits) ?? spots[0];
    placed.push(box(spot));
    out.set(p.m.name, spot);
  }
  return out;
}

/** Score against cost on a log axis: the best value line, a shaded area past the budget, labels on the line. */
export function CostPlot({ points, line, budget, active, hovering, height, onHover, onSelect }: Props) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const w = Math.max(width, 280);
  const lowest = Math.min(...points.map((p) => p.y), 100);
  const yMin = Math.max(0, Math.floor((lowest - 8) / 10) * 10);
  const freePts = points.filter((p) => p.free).sort((a, b) => b.y - a.y);
  const strip = freePts.length > 0;
  const narrow = w < 560;
  const stripW = narrow ? STRIP * 0.6 : STRIP;
  const axisLeft = M.left + (strip ? stripW + (narrow ? STRIP_GAP * 0.6 : STRIP_GAP) : 0);
  const x = (v: number) => axisLeft + ((Math.log10(Math.max(v, COST_FLOOR)) + 2) / 3) * (w - axisLeft - M.right);
  /** Free points spread across the strip, highest score first, so close scores never stack. */
  const px = (p: CostPoint) => (p.free ? M.left + ((freePts.indexOf(p) + 1) * stripW) / (freePts.length + 1) : x(p.x));
  const y = (v: number) => M.top + (1 - (v - yMin) / (100 - yMin)) * (height - M.top - M.bottom);
  const yTicks = Array.from({ length: Math.floor((100 - yMin) / 10) + 1 }, (_, i) => yMin + i * 10);
  const bx = Number.isFinite(budget) ? x(Math.min(budget, 10)) : null;
  const onLine = new Set(line.map((p) => p.m.name));
  const path = line.map((p, i) => `${i ? "L" : "M"}${px(p)} ${y(p.y)}`).join("");
  const hot = points.find((p) => p.m.name === active);
  const compact = narrow;
  const labelled = points.filter((p) => p.m.name === active || (!compact && onLine.has(p.m.name) && p.m.usage.cost_per_1k <= budget));
  const places = placeLabels(labelled, px, y, w - 4);

  return (
    <div ref={ref} className="relative h-full w-full" onPointerLeave={() => onHover(undefined)}>
      <svg width={w} height={height} className="block overflow-visible" role="group" aria-label={copy.sections.cost.title}>
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} className="stroke-line" />
            <text x={M.left - 10} y={y(t) + 4} textAnchor="end" className="cost-tick">{t}</text>
          </g>
        ))}
        {strip ? (
          <g className="pointer-events-none">
            <rect x={M.left} y={M.top} width={stripW} height={height - M.top - M.bottom} rx={10} className="cost-free" />
            <text x={M.left + stripW / 2} y={height - M.bottom + 22} textAnchor="middle" className="cost-tick">{copy.cost.free}</text>
          </g>
        ) : null}
        {X_TICKS.map((t) => (
          <text key={t} x={x(t)} y={height - M.bottom + 22} textAnchor="middle" className="cost-tick">{formatUsd(t)}</text>
        ))}
        <text x={M.left + (w - M.left - M.right) / 2} y={height - 6} textAnchor="middle" className="cost-axis">{copy.cost.x}</text>
        {bx !== null ? (
          <g className="pointer-events-none">
            <rect x={bx} y={M.top} width={Math.max(w - M.right - bx, 0)} height={height - M.top - M.bottom} className="cost-over" />
            <line x1={bx} x2={bx} y1={M.top} y2={height - M.bottom} className="stroke-accent" strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={bx - 6} y={M.top + 14} textAnchor="end" className="cost-budget">{fill(copy.cost.budgetLine, { cost: formatUsd(budget) })}</text>
          </g>
        ) : null}
        {hot ? (
          <g className="pointer-events-none stroke-line-strong" strokeDasharray="3 4">
            <line x1={M.left} x2={px(hot)} y1={y(hot.y)} y2={y(hot.y)} />
            <line x1={px(hot)} x2={px(hot)} y1={y(hot.y)} y2={height - M.bottom} />
          </g>
        ) : null}
        <path d={path} fill="none" className="cost-line stroke-fg-faint" strokeWidth={2} strokeDasharray="6 5" />
        {points.map((p) => {
          const over = p.m.usage.cost_per_1k > budget;
          const on = p.m.name === active;
          const place = places.get(p.m.name);
          return (
            <g key={p.m.name} className="cost-point" style={{ transform: `translate(${px(p)}px, ${y(p.y)}px)`, opacity: over && !on ? 0.28 : hovering && !on ? 0.45 : 1 }}
              tabIndex={0} role="button" aria-label={p.free ? fill(copy.cost.freeLabel, { model: p.m.label, score: p.y.toFixed(1) }) : fill(copy.cost.pointLabel, { model: p.m.label, score: p.y.toFixed(1), cost: formatUsd(p.m.usage.cost_per_1k) })}
              onPointerEnter={() => onHover(p.m.name)} onFocus={() => onHover(p.m.name)} onClick={() => onSelect(p.m.name)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(p.m.name); } }}>
              <circle r={18} className="fill-transparent" />
              <circle r={on ? 10 : 7} fill={p.open ? OPEN : CLOSED} className="cost-dot stroke-surface" strokeWidth={2.5} />
              {place ? <text x={place.dx} y={place.dy} textAnchor={place.anchor} className="cost-label">{p.m.label}</text> : null}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
