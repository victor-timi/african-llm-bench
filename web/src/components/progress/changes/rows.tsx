import { createContext, useContext, type ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Badge, Icon } from "@/components/Badge";
import type { Move } from "@/lib/changes";
import type { ModelResult } from "@/lib/data";
import { formatScore } from "@/lib/format";

/** Opens one model's detail over the page; every change row and table row uses it. */
export const OpenModel = createContext<((name: string) => void) | null>(null);
export const useOpenModel = () => useContext(OpenModel);

export const initial = (org: string) => (org.match(/[A-Za-z0-9]/)?.[0] ?? "").toUpperCase();

export const ordinal = (n: number) => {
  const tens = n % 100, unit = n % 10;
  const suffix = tens > 10 && tens < 14 ? "th" : unit === 1 ? "st" : unit === 2 ? "nd" : unit === 3 ? "rd" : "th";
  return `${n}${suffix}`;
};

export const scoreBadge = (delta: number) => (
  <Badge tone={delta > 0 ? "ok" : "bad"} icon={delta > 0 ? "up" : "down"}>{`${delta > 0 ? "+" : ""}${delta.toFixed(1)}`}</Badge>
);

export const rankBadge = (delta: number) => (
  <Badge tone={delta > 0 ? "ok" : "bad"} icon={delta > 0 ? "up" : "down"}>{fill(delta > 0 ? copy.progress.up : copy.progress.down, { n: Math.abs(delta) })}</Badge>
);

/** The maker's initial in a rounded tile, the row's anchor. */
export function OrgTile({ org }: { org: string }) {
  return <span aria-hidden="true" className="grid size-10 flex-none place-items-center rounded-[12px] bg-raised text-base font-bold text-fg">{initial(org)}</span>;
}

/** A clickable row: the whole row opens the model's detail. */
function RowButton({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  const open = useOpenModel();
  return (
    <li>
      <button type="button" onClick={() => open?.(name)} aria-haspopup="dialog" aria-label={fill(copy.progress.open, { model: label })}
        className="fx group/row -mx-3 flex w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-[16px] px-3 py-2.5 text-left outline-none hover:bg-raised focus-visible:bg-raised focus-visible:shadow-[0_0_0_2px_var(--color-accent)]">
        {children}
      </button>
    </li>
  );
}

/** A model new to the board: maker tile, name over maker, then its overall score and rank. */
export function NewRow({ m }: { m: ModelResult }) {
  return (
    <RowButton name={m.name} label={m.label}>
      <OrgTile org={m.org} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="fx font-semibold text-fg group-hover/row:text-accent">{m.label}</span>
        <span className="text-sm text-fg-muted">{m.org} · {m.open_weights ? copy.table.open : copy.table.closed}</span>
      </span>
      <span className="flex flex-none flex-col items-end">
        <span className="figure text-xl text-fg">{formatScore(m.overall)}</span>
        <span className="text-sm text-fg-muted">{m.rank ? fill(copy.progress.rankOf, { n: m.rank }) : "–"}</span>
      </span>
    </RowButton>
  );
}

/** A model that moved: name over its rank path, then the score and rank badges. */
export function MoveRow({ move, org }: { move: Move; org: string }) {
  return (
    <RowButton name={move.name} label={move.label}>
      <OrgTile org={org} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="fx font-semibold text-fg group-hover/row:text-accent">{move.label}</span>
        <span className="text-sm text-fg-muted">{move.rank ? fill(copy.progress.fromTo, { from: ordinal(move.rank.from), to: ordinal(move.rank.to) }) : org}</span>
      </span>
      <span className="flex flex-none flex-wrap justify-end gap-1.5">
        {move.score !== undefined ? scoreBadge(move.score) : null}
        {move.rank ? rankBadge(move.rank.delta) : null}
      </span>
      <Icon name="arrow" className="size-3.5 flex-none text-accent opacity-0 transition-opacity duration-(--dur-base) group-hover/row:opacity-100" />
    </RowButton>
  );
}
