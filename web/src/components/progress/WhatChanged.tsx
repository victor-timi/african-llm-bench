import { createContext, useContext, useState, type ReactNode } from "react";
import { CardHeader } from "@/components/ui/CardHeader";
import { copy, fill } from "@/copy/en";
import { Badge, Icon, type ICONS } from "@/components/Badge";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { ModelSheet } from "@/components/progress/ModelSheet";
import type { Change, RunChanges } from "@/lib/changes";
import type { Leaderboard } from "@/lib/data";
import { formatDate } from "@/lib/format";

function Card({ title, icon, count, children }: { title: string; icon: keyof typeof ICONS; count: number; children: ReactNode }) {
  return (
    <div className="card flex flex-col gap-4 pt-5">
      <CardHeader icon={icon} title={title}>{count ? <Badge tone="neutral" icon="list">{count}</Badge> : null}</CardHeader>
      {count ? <ul className="flex flex-col gap-1">{children}</ul> : <StatusPanel size="sm" icon="steady" title={copy.progress.none} body={copy.progress.noneBody} />}
    </div>
  );
}

const OpenModel = createContext<((name: string) => void) | null>(null);

/** A model in a change list; it opens that model's detail over the page. */
function Row({ name, label, badge }: { name: string; label: string; badge: ReactNode }) {
  const open = useContext(OpenModel);
  return (
    <li>
      <button type="button" onClick={() => open?.(name)} aria-haspopup="dialog" aria-label={fill(copy.progress.open, { model: label })}
        className="fx group/row -mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center justify-between gap-3 rounded-[12px] px-2 py-1.5 text-left outline-none hover:bg-raised focus-visible:bg-raised focus-visible:shadow-[0_0_0_2px_var(--color-accent)]">
        <span className="flex items-center gap-2 font-medium group-hover/row:text-accent">{label}
          <Icon name="arrow" className="size-3.5 -translate-x-1 opacity-0 transition-[opacity,translate] duration-(--dur-base) group-hover/row:translate-x-0 group-hover/row:opacity-100" />
        </span>
        {badge}
      </button>
    </li>
  );
}

/** No gains and no drops: one card that says so with the run's real figures. */
function Held({ held }: { held: RunChanges["held"] }) {
  const p = copy.progress;
  const figures = [
    { label: p.heldCount, value: String(held.count) },
    { label: p.heldBiggest, value: fill(p.points, { n: held.biggest.toFixed(1) }) },
    { label: p.heldMargin, value: fill(p.margin, { n: held.margin.toFixed(1) }) },
  ];
  return (
    <div className="card flex flex-col gap-5 pt-5 sm:col-span-2" role="status">
      <div className="flex items-center gap-3">
        <span className="grid size-9 flex-none place-items-center rounded-control bg-head text-accent-fill"><Icon name="steady" className="size-4" /></span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="font-semibold text-fg">{p.held}</h3>
          <p className="text-sm text-fg-muted">{p.heldBody}</p>
        </div>
        <Badge tone="ok" icon="check">{p.none}</Badge>
      </div>
      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {figures.map((f) => (
          <div key={f.label} className="flex flex-col gap-1 rounded-[16px] bg-raised px-4 py-3">
            <dt className="text-sm text-fg-muted">{f.label}</dt>
            <dd className="figure text-2xl text-fg">{f.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const points = (c: Change) => `${c.delta > 0 ? "+" : ""}${c.delta.toFixed(1)}`;
const scoreBadge = (c: Change) => <Badge tone={c.delta > 0 ? "ok" : "bad"} icon={c.delta > 0 ? "up" : "down"}>{points(c)}</Badge>;
const ordinal = (n: number) => {
  const tens = n % 100, unit = n % 10;
  const suffix = tens > 10 && tens < 14 ? "th" : unit === 1 ? "st" : unit === 2 ? "nd" : unit === 3 ? "rd" : "th";
  return `${n}${suffix}`;
};

/** The move in places; hovering the row swaps it for the two ranks, e.g. 4th → 7th. */
const rankBadge = (c: Change) => (
  <Badge tone={c.delta > 0 ? "ok" : "bad"} icon={c.delta > 0 ? "up" : "down"}>
    <span className="grid [&>*]:col-start-1 [&>*]:row-start-1">
      <span className="fx group-hover/row:opacity-0">{fill(c.delta > 0 ? copy.progress.up : copy.progress.down, { n: Math.abs(c.delta) })}</span>
      {c.from && c.to ? <span className="fx text-right opacity-0 group-hover/row:opacity-100">{fill(copy.progress.fromTo, { from: ordinal(c.from), to: ordinal(c.to) })}</span> : null}
    </span>
  </Badge>
);

/** The latest run against the one before: gains, drops, new models and rank moves. */
export function WhatChanged({ changes, data }: { changes: RunChanges; data: Leaderboard }) {
  const [name, setName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const pick = (n: string) => { if (data.models.some((m) => m.name === n)) { setName(n); setOpen(true); } };
  return (
    <OpenModel.Provider value={pick}>
    <div className="flex flex-col items-start gap-4">
      <Badge tone="neutral" icon="clock">{fill(copy.progress.since, { date: formatDate(changes.since) })}</Badge>
      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {changes.gains.length || changes.drops.length ? <>
        <Card title={copy.progress.gains} icon="up" count={changes.gains.length}>
          {changes.gains.map((c) => <Row key={c.name} name={c.name} label={c.label} badge={scoreBadge(c)} />)}
        </Card>
        <Card title={copy.progress.drops} icon="down" count={changes.drops.length}>
          {changes.drops.map((c) => <Row key={c.name} name={c.name} label={c.label} badge={scoreBadge(c)} />)}
        </Card>
        </> : <Held held={changes.held} />}
        <Card title={copy.progress.joined} icon="plus" count={changes.joined.length}>
          {changes.joined.map((m) => <Row key={m.name} name={m.name} label={m.label} badge={<Badge tone="gold" icon="plus">{m.org}</Badge>} />)}
        </Card>
        <Card title={copy.progress.ranks} icon="list" count={changes.rankMoves.length}>
          {changes.rankMoves.map((c) => <Row key={c.name} name={c.name} label={c.label} badge={rankBadge(c)} />)}
        </Card>
      </div>
    </div>
    <ModelSheet data={data} m={data.models.find((m) => m.name === name) ?? null} open={open} onClose={() => setOpen(false)} />
    </OpenModel.Provider>
  );
}
