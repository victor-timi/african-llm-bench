import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { ModelIdentity } from "@/components/ui/ModelIdentity";
import type { ModelResult } from "@/lib/data";

interface Props {
  m: ModelResult;
  open: boolean;
  move: number | undefined;
  onToggle: () => void;
}

/** The model column of a Text board row, pinned left when the table scrolls. */
export function ModelCell({ m, open, move, onToggle }: Props) {
  return (
    <td className="fx sticky left-0 z-1 rounded-l-[var(--radius-card)] border-y border-l border-transparent bg-surface py-3 pr-2 pl-3 align-top group-hover:bg-sunken md:py-5 md:pr-3 md:pl-4">
      <ModelIdentity rank={m.rank} label={m.label} org={m.org} open={open} onToggle={onToggle}>
        <Badge tone={m.open_weights ? "ok" : "neutral"} icon={m.open_weights ? "open" : "lock"}>{m.open_weights ? copy.table.open : copy.table.closed}</Badge>
        {m.thinking ? <Badge tone="gold" icon="think">{copy.table.thinking}</Badge> : null}
        {move ? <Badge tone={move > 0 ? "ok" : "bad"} icon={move > 0 ? "up" : "down"}>{fill(move > 0 ? copy.progress.up : copy.progress.down, { n: Math.abs(move) })}</Badge> : null}
      </ModelIdentity>
    </td>
  );
}
