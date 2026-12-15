import type { ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import type { Move } from "@/lib/changes";
import type { ModelResult } from "@/lib/data";
import { formatScore } from "@/lib/format";
import { OrgTile, ordinal, rankBadge, scoreBadge, useOpenModel } from "@/components/progress/changes/rows";

/** A plain table for a dialog: header in the label style, every cell left-aligned, rows open the model. */
function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="-mx-2 overflow-x-auto px-2">
      <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-left">
        <thead>
          <tr>{head.map((h) => <th key={h} scope="col" className="px-3 pb-2 text-left text-sm font-semibold text-fg-muted">{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Row({ name, label, org, children }: { name: string; label: string; org: string; children: ReactNode }) {
  const open = useOpenModel();
  return (
    <tr onClick={() => open?.(name)} className="fx group/row cursor-pointer [&>td]:px-3 [&>td]:py-2.5 [&>td]:text-fg [&>td:first-child]:rounded-l-[14px] [&>td:last-child]:rounded-r-[14px] hover:[&>td]:bg-raised">
      <td>
        <button type="button" onClick={(e) => { e.stopPropagation(); open?.(name); }} aria-haspopup="dialog" aria-label={fill(copy.progress.open, { model: label })}
          className="fx flex items-center gap-3 rounded-[12px] text-left outline-none focus-visible:shadow-[0_0_0_2px_var(--color-accent)]">
          <OrgTile org={org} />
          <span className="fx font-semibold group-hover/row:text-accent">{label}</span>
        </button>
      </td>
      {children}
    </tr>
  );
}

const c = copy.progress.col;

export function NewModelsTable({ models }: { models: ModelResult[] }) {
  return (
    <Table head={[c.model, c.maker, c.weights, c.overall, c.rank]}>
      {models.map((m) => (
        <Row key={m.name} name={m.name} label={m.label} org={m.org}>
          <td>{m.org}</td>
          <td><Badge tone="neutral" icon={m.open_weights ? "open" : "lock"}>{m.open_weights ? copy.table.open : copy.table.closed}</Badge></td>
          <td className="figure text-lg">{formatScore(m.overall)}</td>
          <td>{m.rank ? fill(copy.progress.rankOf, { n: m.rank }) : "–"}</td>
        </Row>
      ))}
    </Table>
  );
}

export function MovesTable({ moves, orgOf, overallOf }: { moves: Move[]; orgOf: (name: string) => string; overallOf: (name: string) => string }) {
  return (
    <Table head={[c.model, c.score, c.before, c.now, c.overall]}>
      {moves.map((m) => (
        <Row key={m.name} name={m.name} label={m.label} org={orgOf(m.name)}>
          <td>{m.score !== undefined ? scoreBadge(m.score) : "–"}</td>
          <td>{m.rank ? ordinal(m.rank.from) : "–"}</td>
          <td><span className="flex items-center gap-2">{m.rank ? <>{ordinal(m.rank.to)}{rankBadge(m.rank.delta)}</> : "–"}</span></td>
          <td className="figure text-lg">{overallOf(m.name)}</td>
        </Row>
      ))}
    </Table>
  );
}
