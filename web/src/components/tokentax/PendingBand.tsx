import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import type { TaxModel } from "@/lib/tokenTax";

/** Models without a count yet, in one compact band instead of rows of dashes. */
export function PendingBand({ models }: { models: TaxModel[] }) {
  if (!models.length) return null;
  return (
    <div className="flex flex-col gap-3 rounded-[14px] bg-sunken p-4">
      <div className="flex flex-col gap-0.5">
        <span className="label">{copy.tokenTax.notCounted}</span>
        <p className="text-sm text-fg-muted">{copy.tokenTax.notCountedNote}</p>
      </div>
      <ul className="flex flex-wrap gap-2">
        {models.map((m) => <li key={m.model}><Badge tone="neutral" icon="clock">{m.label}</Badge></li>)}
      </ul>
    </div>
  );
}
