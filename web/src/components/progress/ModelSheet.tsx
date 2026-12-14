import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { Sheet } from "@/components/ui/Sheet";
import { ModelDetail } from "@/components/leaderboard/ModelDetail";
import type { Leaderboard, ModelResult } from "@/lib/data";
import { formatScore, formatUsd } from "@/lib/format";

/** The headline figures under the model's name: rank, overall score, cost and missed answers. */
function Summary({ data, m }: { data: Leaderboard; m: ModelResult }) {
  const figures = [
    { label: copy.table.rank, value: m.rank ? fill(copy.headline.rank, { n: m.rank, total: data.models.length }) : "–", lead: true },
    { label: copy.table.overall, value: formatScore(m.overall) },
    { label: copy.table.cost, value: formatUsd(m.usage.cost_per_1k) },
    { label: copy.table.noAnswer, value: `${m.usage.no_answer_pct.toFixed(1)}%` },
  ];
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {figures.map((f) => (
        <div key={f.label} className={`flex flex-col gap-1 rounded-[16px] px-4 py-3 ${f.lead ? "bg-head text-on-head" : "bg-raised"}`}>
          <dt className={`text-sm ${f.lead ? "text-on-head/80" : "text-fg-muted"}`}>{f.label}</dt>
          <dd className={`figure text-2xl ${f.lead ? "text-accent-fill" : "text-fg"}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** One model's full detail over the progress page, so the reader stays where they were. */
export function ModelSheet({ data, m, open, onClose }: { data: Leaderboard; m: ModelResult | null; open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open && m !== null} onClose={onClose} eyebrow={m?.org ?? ""} title={m?.label ?? ""} closeLabel={copy.compare.close}
      icon={<span className="grid size-12 flex-none place-items-center rounded-[14px] bg-head text-lg font-semibold text-accent-fill">{m?.org.charAt(0)}</span>}
      lead={m ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            <Badge tone="neutral" icon={m.open_weights ? "open" : "lock"}>{m.open_weights ? copy.table.open : copy.table.closed}</Badge>
            {m.thinking ? <Badge tone="neutral" icon="think">{copy.table.thinking}</Badge> : null}
          </div>
          <Summary data={data} m={m} />
        </div>
      ) : null}>
      {m ? <ModelDetail data={data} m={m} inSheet /> : null}
    </Sheet>
  );
}
