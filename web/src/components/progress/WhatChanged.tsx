import { useEffect, useState } from "react";
import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { ModelSheet } from "@/components/progress/ModelSheet";
import { ChangeCard } from "@/components/progress/changes/ChangeCard";
import { Figures } from "@/components/progress/changes/Figures";
import { MoveRow, NewRow, OpenModel } from "@/components/progress/changes/rows";
import { MovesTable, NewModelsTable } from "@/components/progress/changes/tables";
import { StatusPanel } from "@/components/ui/StatusPanel";
import { mergeMoves, type RunChanges } from "@/lib/changes";
import type { Leaderboard, ModelResult } from "@/lib/data";
import { formatDate, formatScore } from "@/lib/format";

/** Local development only: `?many` fills every list to 12 rows from the board's models, to see long lists. */
function usePreviewChanges(changes: RunChanges, data: Leaderboard): RunChanges {
  const [many, setMany] = useState(false);
  useEffect(() => { if (import.meta.env.DEV) setMany(new URLSearchParams(location.search).has("many")); }, []);
  if (!many) return changes;
  const pick = (i: number) => data.models[i % data.models.length];
  const fillTo = <T,>(list: T[], make: (i: number) => T) => [...list, ...Array.from({ length: Math.max(0, 12 - list.length) }, (_, i) => make(i + list.length))];
  return {
    ...changes,
    gains: fillTo(changes.gains, (i) => ({ name: pick(i).name, label: pick(i).label, delta: +(3 - i * 0.2).toFixed(1) })),
    drops: fillTo(changes.drops, (i) => ({ name: pick(i + 3).name, label: pick(i + 3).label, delta: -(3 - i * 0.2).toFixed(1) })),
    joined: fillTo(changes.joined, (i) => ({ ...changes.joined[0], name: pick(i + 6).name, label: pick(i + 6).label, org: pick(i + 6).org })),
    rankMoves: fillTo(changes.rankMoves, (i) => ({ name: pick(i + 9).name, label: pick(i + 9).label, delta: i % 2 ? i : -i - 1, from: i + 2, to: i % 2 ? 2 : i + 3 })),
  };
}

/** No model moved: say so with the run's real figures. */
function Held({ held }: { held: RunChanges["held"] }) {
  const p = copy.progress;
  const figures = [
    { label: p.heldCount, value: String(held.count) },
    { label: p.heldBiggest, value: fill(p.points, { n: held.biggest.toFixed(1) }) },
    { label: p.heldMargin, value: fill(p.margin, { n: held.margin.toFixed(1) }) },
  ];
  return (
    <div className="flex flex-col gap-4" role="status">
      <div className="flex flex-col gap-1">
        <p className="font-semibold text-fg">{p.held}</p>
        <p className="text-sm text-fg-muted">{p.heldBody}</p>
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

/** The latest run against the one before: the models new to the board, and every model that moved. */
export function WhatChanged({ changes: real, data }: { changes: RunChanges; data: Leaderboard }) {
  const changes = usePreviewChanges(real, data);
  const [name, setName] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const pick = (n: string) => { if (data.models.some((m) => m.name === n)) { setName(n); setOpen(true); } };
  const byName = new Map(data.models.map((m) => [m.name, m]));
  const p = copy.progress;
  const since = fill(p.since, { date: formatDate(changes.since) });
  const joined = changes.joined.flatMap((h): ModelResult[] => { const m = byName.get(h.name); return m ? [m] : []; });
  const moves = mergeMoves(changes);
  const ranks = joined.flatMap((m) => m.rank ?? []);
  const biggest = Math.max(0, ...moves.map((m) => Math.abs(m.score ?? 0)));
  return (
    <OpenModel.Provider value={pick}>
      <div className="flex flex-col items-start gap-4">
        <Badge tone="neutral" icon="clock">{since}</Badge>
        <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <ChangeCard title={p.joined} icon="tag" eyebrow={since}
            rows={joined.map((m) => <NewRow key={m.name} m={m} />)}
            empty={<StatusPanel size="sm" icon="steady" title={p.none} />}
            lead={<Figures figures={[
              { label: p.joined, value: joined.length, lead: true },
              { label: p.openWeights, value: joined.filter((m) => m.open_weights).length },
              { label: p.bestRank, value: ranks.length ? fill(p.rankOf, { n: Math.min(...ranks) }) : "–" },
              { label: p.makers, value: new Set(joined.map((m) => m.org)).size },
            ]} />}
            table={<NewModelsTable models={joined} />} />
          <ChangeCard title={p.moves} icon="updown" eyebrow={since}
            rows={moves.map((m) => <MoveRow key={m.name} move={m} org={byName.get(m.name)?.org ?? ""} />)}
            empty={<Held held={changes.held} />}
            lead={<Figures figures={[
              { label: p.moves, value: moves.length, lead: true },
              { label: p.movedUp, value: moves.filter((m) => (m.rank?.delta ?? m.score ?? 0) > 0).length },
              { label: p.movedDown, value: moves.filter((m) => (m.rank?.delta ?? m.score ?? 0) < 0).length },
              { label: p.biggestMove, value: fill(p.points, { n: biggest.toFixed(1) }) },
            ]} />}
            table={<MovesTable moves={moves} orgOf={(n) => byName.get(n)?.org ?? ""} overallOf={(n) => { const m = byName.get(n); return m ? formatScore(m.overall) : "–"; }} />} />
        </div>
      </div>
      <ModelSheet data={data} m={name ? byName.get(name) ?? null : null} open={open} onClose={() => setOpen(false)} />
    </OpenModel.Provider>
  );
}
