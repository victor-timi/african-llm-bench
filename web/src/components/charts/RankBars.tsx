import { useState, type KeyboardEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChartTooltip } from "@/components/charts/ChartTooltip";
import { useWidth } from "@/components/charts/useWidth";

export interface BarDatum {
  key: string;
  label: string;
  value: number;
  display: string;
  /** The maker, under the name in the hover card. */
  sub?: string;
  detail?: string;
  colour: string;
}

interface Props {
  data: BarDatum[];
  domain?: [number, number];
  /** The model active in any linked chart; the other bars dim. */
  active?: string | null;
  onHover?: (key: string | null) => void;
  label: string;
}

const ROW = 34;
const BAR = 20;
const RANK_W = 34;
const VALUE_W = 84;
const LABEL_FONT = '500 14px "Instrument Sans", ui-sans-serif, system-ui, sans-serif';

/** The chart's height for this many bars, so cards size to fit every row. */
export const rankBarsHeight = (count: number, min = 300) => Math.max(min, count * ROW + 8);

let measurer: CanvasRenderingContext2D | null | undefined;
/** The widest label in pixels, so names are never cut off. */
function labelWidth(labels: string[]) {
  measurer ??= typeof document === "undefined" ? null : document.createElement("canvas").getContext("2d");
  if (!measurer) return Math.max(...labels.map((l) => l.length * 7.6), 0);
  measurer.font = LABEL_FONT;
  return Math.max(...labels.map((l) => measurer!.measureText(l).width), 0);
}
const TIP_W = 272;
const GAP = 14;

/** Beside the hovered bar's value when the chart is wide enough, centred on the row; otherwise against the right edge, just below the row (above it near the bottom), so the hovered bar stays in view. */
function tipPlace(index: number, barEnd: number, width: number, rows: number) {
  const besideLeft = barEnd + VALUE_W + GAP;
  if (besideLeft + TIP_W <= width) return { left: besideLeft, top: index * ROW + ROW / 2, shift: "-50%" };
  const left = Math.max(0, width - TIP_W);
  return index < rows - 4 ? { left, top: (index + 1) * ROW + 6, shift: "0" } : { left, top: index * ROW - 6, shift: "-100%" };
}

/** Horizontal bars, one per model. One active row drives the highlight and the tooltip; each row's full height is its hit area. */
export function RankBars({ data, domain, active: linked = null, onHover, label }: Props) {
  const { ref, width } = useWidth<HTMLDivElement>();
  const [own, setOwn] = useState<string | null>(null);
  const still = useReducedMotion();
  const active = own ?? linked;
  const set = (key: string | null) => { setOwn(key); onHover?.(key); };
  const LABEL_W = RANK_W + Math.ceil(labelWidth(data.map((d) => d.label))) + 14;
  const max = Math.max(domain?.[1] ?? 0, ...data.map((d) => d.value), 0);
  const track = Math.max(width - LABEL_W - VALUE_W, 0);
  const index = data.findIndex((d) => d.key === own);
  const shown = index >= 0 ? data[index] : null;
  const barEnd = shown && max > 0 ? LABEL_W + (Math.min(shown.value, max) / max) * track : LABEL_W;
  const tip = tipPlace(index, barEnd, width, data.length);

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = index < 0 ? 0 : Math.min(Math.max(index + (e.key === "ArrowDown" ? 1 : -1), 0), data.length - 1);
    set(data[next]?.key ?? null);
  };

  return (
    <div ref={ref} className="relative h-full w-full rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-accent" tabIndex={0} aria-label={label}
      onKeyDown={onKey} onFocus={() => set(own ?? data[0]?.key ?? null)} onBlur={() => set(null)} onPointerLeave={() => set(null)}>
      {width > 0 ? (
        <svg data-chart width={width} height={data.length * ROW} aria-hidden="true">
          {data.map((d, i) => {
            const y = i * ROW;
            const w = max > 0 ? (Math.min(d.value, max) / max) * track : 0;
            const dim = active !== null && active !== d.key;
            return (
              <g key={d.key} onPointerEnter={() => set(d.key)}>
                <rect x={0} y={y + 2} width={width} height={ROW - 4} rx={10} style={{ fill: own === d.key ? "var(--color-raised)" : "transparent", transition: "fill 240ms ease" }} />
                <text x={RANK_W - 12} y={y + ROW / 2} textAnchor="end" dominantBaseline="central" fontSize={14}
                  style={{ fill: "var(--color-fg-muted)", fontFamily: "var(--font-body)", fontWeight: 600, fontVariantNumeric: "tabular-nums", opacity: dim ? 0.55 : 1 }}>{i + 1}</text>
                <text x={RANK_W} y={y + ROW / 2} dominantBaseline="central" fontSize={14}
                  style={{ fill: "var(--color-fg)", fontFamily: "var(--font-body)", fontWeight: 500, opacity: dim ? 0.55 : 1, transition: "opacity 240ms ease" }}>{d.label}</text>
                <rect x={LABEL_W} y={y + (ROW - BAR) / 2} width={track} height={BAR} rx={BAR / 2} style={{ fill: "var(--color-raised)" }} />
                <motion.rect x={LABEL_W} y={y + (ROW - BAR) / 2} height={BAR} rx={BAR / 2} fill={d.colour}
                  initial={{ width: 0 }} animate={{ width: Math.max(w, d.value > 0 ? BAR : 0) }} transition={still ? { duration: 0 } : { duration: 0.8, delay: i * 0.03, ease: [0.2, 0.7, 0.2, 1] }}
                  style={{ fillOpacity: dim ? 0.28 : 1, stroke: "var(--color-fg)", strokeOpacity: dim ? 0.08 : 0.22, strokeWidth: 1, transition: "fill-opacity 240ms ease" }} />
                <text x={width - 4} y={y + ROW / 2} textAnchor="end" dominantBaseline="central" fontSize={14}
                  style={{ fill: "var(--color-fg)", fontFamily: "var(--font-body)", fontWeight: 600, fontVariantNumeric: "tabular-nums", opacity: dim ? 0.55 : 1, transition: "opacity 240ms ease" }}>{d.display}</text>
              </g>
            );
          })}
        </svg>
      ) : null}
      <ol className="sr-only">{data.map((d, i) => <li key={d.key}>{`${i + 1}. ${d.label}: ${d.display}`}</li>)}</ol>
      {shown ? (
        <div className="pointer-events-none absolute z-10 transition-[left,top] duration-200 ease-out" style={{ left: tip.left, top: tip.top, transform: `translateY(${tip.shift})` }}>
          <ChartTooltip active payload={[{ payload: shown }]} metric={label} rank={{ n: index + 1, total: data.length }} />
        </div>
      ) : null}
    </div>
  );
}
