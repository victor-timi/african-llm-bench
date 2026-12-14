import { Icon } from "@/components/Badge";
import { copy } from "@/copy/en";
import { costLabel } from "@/lib/costLabel";
import type { CostPoint, Picks } from "@/lib/costPicks";
import { PickIcon } from "@/components/ui/PickIcon";

const KINDS = ["best", "value", "open"] as const;

interface Props { picks: Picks; active?: string; onSelect: (name: string) => void }

function Pick({ kind, p, on, onSelect }: { kind: (typeof KINDS)[number]; p?: CostPoint; on: boolean; onSelect: (name: string) => void }) {
  if (!p) {
    return (
      <div className="flex min-h-22 items-center gap-3 rounded-[14px] bg-raised px-4 py-3">
        <span className="tile grid size-9 flex-none place-items-center rounded-control"><Icon name="coin" className="size-4" /></span>
        <span className="flex flex-col"><span className="label">{copy.cost.picks[kind]}</span><span className="text-sm font-semibold text-fg">{copy.cost.none}</span></span>
      </div>
    );
  }
  return (
    <button type="button" onClick={() => onSelect(p.m.name)} aria-pressed={on}
      className={`fx flex min-h-22 w-full items-center gap-3 rounded-[14px] px-4 py-3 text-left outline-none ${on ? "bg-surface shadow-card" : "bg-raised hover:bg-raised-2 focus-visible:bg-raised-2"}`}>
      <PickIcon kind={kind} on={on} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="label text-fg-faint">{copy.cost.picks[kind]}</span>
        <span className="font-semibold text-fg">{p.m.label}</span>
        <span className="text-sm text-fg-muted">{costLabel(p.m)} · {p.m.org}</span>
      </span>
      <span className="numeral numeral-sm flex-none text-fg">{p.y.toFixed(1)}</span>
    </button>
  );
}

/** The three answers to "which model should I use": best score, best value and best open model within the budget. */
export function CostPicks({ picks, active, onSelect }: Props) {
  return (
    <div className="flex flex-col gap-2">
      {KINDS.map((k) => <Pick key={k} kind={k} p={picks[k]} on={picks[k]?.m.name === active} onSelect={onSelect} />)}
    </div>
  );
}
