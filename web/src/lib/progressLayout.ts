import type { SeriesRow } from "@/lib/changes";

/** Run dates as short labels: the day while runs are close together, the month once they span a season. */
export function dateLabel(rows: SeriesRow[]): (iso: string) => string {
  const first = rows[0]?.date, last = rows[rows.length - 1]?.date;
  const span = first && last ? (Date.parse(String(last)) - Date.parse(String(first))) / 86_400_000 : 0;
  const opts: Intl.DateTimeFormatOptions = span < 120 ? { day: "numeric", month: "short" } : { month: "short", year: "numeric" };
  return (iso) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });
}

/** A score domain that fits the data with some air, in steps of 10, never past 0 or 100. */
export function scoreDomain(rows: SeriesRow[], names: string[]): [number, number] {
  const values = rows.flatMap((r) => names.map((n) => r[n]).filter((v): v is number => typeof v === "number"));
  if (!values.length) return [0, 100];
  return [Math.max(0, Math.floor((Math.min(...values) - 4) / 10) * 10), Math.min(100, Math.ceil((Math.max(...values) + 4) / 10) * 10)];
}

/** The latest score a model has inside the rows, and the one before it. */
export function lastTwo(rows: SeriesRow[], name: string): { last?: number; previous?: number; index: number } {
  const hits = rows.map((r, i) => [r[name], i] as const).filter(([v]) => typeof v === "number") as [number, number][];
  const [last, index] = hits[hits.length - 1] ?? [undefined, -1];
  return { last, previous: hits[hits.length - 2]?.[0], index };
}

/** Spreads end labels so none sits closer than `gap` to the next, keeping them inside top and bottom. */
export function spread(ys: number[], gap: number, top: number, bottom: number): number[] {
  const order = ys.map((y, i) => [y, i] as const).sort((a, b) => a[0] - b[0]);
  const out = order.map(([y]) => y);
  for (let i = 1; i < out.length; i++) out[i] = Math.max(out[i], out[i - 1] + gap);
  for (let i = out.length - 1; i >= 0; i--) out[i] = Math.min(out[i], (i === out.length - 1 ? bottom : out[i + 1] - gap));
  for (let i = 0; i < out.length; i++) out[i] = Math.max(out[i], i === 0 ? top : out[i - 1] + gap);
  const placed = new Array<number>(ys.length);
  order.forEach(([, idx], k) => { placed[idx] = out[k]; });
  return placed;
}
