import type { ReactNode } from "react";
import { copy } from "@/copy/en";
import type { ICONS } from "@/components/Badge";
import { CardHeader } from "@/components/ui/CardHeader";
import { Bars } from "@/components/leaderboard/detail/Bars";
import { FigureTable, type Tile } from "@/components/leaderboard/detail/FigureTable";
import { Writing } from "@/components/leaderboard/detail/Writing";
import type { Leaderboard, ModelResult, Score } from "@/lib/data";
import { formatScore, formatUsd } from "@/lib/format";

const d = copy.detail;

/** One detail card: the icon heading, then its content. */
function Card({ title, icon, children }: { title: string; icon: keyof typeof ICONS; children: ReactNode }) {
  return (
    <section className="card flex flex-col gap-3 pt-5">
      <CardHeader icon={icon} title={title} />
      {children}
    </section>
  );
}

const field = (data: Leaderboard, pick: (m: ModelResult) => Score | undefined) => data.models.flatMap((x) => (pick(x)?.score != null ? [pick(x)!.score] : []));

/** Everything measured for one model as four cards: by language, by task, cost and reliability, and the writing judge. */
export function ModelDetail({ data, m, inSheet = false }: { data: Leaderboard; m: ModelResult; /** Two columns on a white page, for the dialog. */ inSheet?: boolean }) {
  const u = m.usage;
  const split = m.splits?.public && m.splits.heldout ? m.splits : null;
  const cost: Tile[] = [
    { icon: "coin", label: d.cost1k, value: formatUsd(u.cost_per_1k) },
    { icon: "coin", label: d.costAnswer, value: formatUsd(u.cost_per_1k / 1000) },
    { icon: "down", label: d.priceIn, value: formatUsd(m.price_in) },
    { icon: "up", label: d.priceOut, value: formatUsd(m.price_out) },
  ];
  const reliability: Tile[] = [
    { icon: "slash", label: d.noAnswer, value: `${u.no_answer_pct.toFixed(1)}%` },
    { icon: "think", label: d.thinkingTokens, value: Math.round(u.thinking_per_item).toLocaleString("en-GB") },
    ...(split ? [{ icon: "open", label: d.publicItems, value: formatScore(split.public) }, { icon: "lock", label: d.heldOutItems, value: formatScore(split.heldout) }] satisfies Tile[] : []),
  ];
  return (
    <div className={inSheet ? "grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0" : "grid grid-cols-1 gap-3 bg-sunken p-3 sm:p-4 md:grid-cols-2 2xl:grid-cols-4"}>
      <Card title={d.languages} icon="talk">
        <Bars items={data.languages.map((l) => ({ key: l.code, label: l.name, score: m.langs[l.code] ?? null, field: field(data, (x) => x.langs[l.code]) }))} />
      </Card>
      <Card title={d.groups} icon="flask">
        <Bars items={data.groups.map((g) => ({ key: g, label: copy.groups[g], score: m.groups[g] ?? null, field: field(data, (x) => x.groups[g]) }))} />
      </Card>
      <Card title={d.costTitle} icon="coin">
        <FigureTable groups={[{ title: d.cost, rows: cost }, { title: d.reliability, rows: reliability }]} />
      </Card>
      <Card title={d.writing} icon="pen"><Writing data={data} m={m} /></Card>
    </div>
  );
}
