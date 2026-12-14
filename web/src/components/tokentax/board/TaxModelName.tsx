import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { ModelIdentity } from "@/components/ui/ModelIdentity";
import type { Measured } from "@/lib/tokenTaxStats";

/** Rank by average tax, then the shared model identity with the weights badge. */
export function TaxModelName({ m, rank, open, onToggle }: { m: Measured; rank: number; open: boolean; onToggle: () => void }) {
  return (
    <ModelIdentity rank={rank} label={m.label} org={m.org} open={open} onToggle={onToggle}>
      <Badge tone={m.open_weights ? "ok" : "neutral"} icon={m.open_weights ? "open" : "lock"}>{m.open_weights ? copy.table.open : copy.table.closed}</Badge>
    </ModelIdentity>
  );
}
