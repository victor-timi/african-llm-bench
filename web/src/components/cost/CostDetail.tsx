import { copy, fill } from "@/copy/en";
import { costNote } from "@/lib/costLabel";
import { Badge } from "@/components/Badge";
import type { CostPoint } from "@/lib/costPicks";
import type { Leaderboard } from "@/lib/data";
import { formatRange, formatScore } from "@/lib/format";

/** The chosen model: score in this view, cost, and its score in each language; the same height for every model. */
export function CostDetail({ p, data }: { p: CostPoint; data: Leaderboard }) {
  const range = formatRange({ score: p.y, se: p.se });
  return (
    <div className="flex flex-1 flex-col gap-4 rounded-[14px] bg-surface p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="title min-h-[2lh] text-fg">{p.m.label}</span>
          <span className="text-sm text-fg-muted">{p.m.org}</span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="numeral numeral-md text-accent">{p.y.toFixed(1)}</span>
          {range ? <span className="text-sm whitespace-nowrap text-fg-faint">{fill(copy.table.range, { value: range })}</span> : null}
        </div>
      </div>
      <div className="flex min-h-[3.875rem] flex-wrap content-start gap-1.5">
        <Badge tone={p.open ? "ok" : "neutral"} icon={p.open ? "open" : "lock"}>{p.open ? copy.table.open : copy.table.closed}</Badge>
        {p.m.thinking ? <Badge tone="gold" icon="think">{copy.table.thinking}</Badge> : null}
        <Badge tone="accent" icon="coin">{costNote(p.m)}</Badge>
      </div>
      <p className="label text-fg-faint">{copy.cost.byLanguage}</p>
      <ul className="flex flex-col gap-2">
        {data.languages.map((l) => (
          <li key={l.code} className="grid grid-cols-[7.5rem_minmax(0,1fr)_2.75rem] items-center gap-3 text-sm">
            <span className="text-fg-muted">{l.name}</span>
            <span className="block h-1.5 overflow-hidden rounded-full bg-raised-2" aria-hidden="true"><span className="cost-bar block h-full rounded-full" style={{ width: `${p.m.langs[l.code]?.score ?? 0}%`, background: p.open ? "var(--color-series-1)" : "var(--color-series-2)" }} /></span>
            <span className="text-right font-mono text-fg">{formatScore(p.m.langs[l.code] ?? null)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
