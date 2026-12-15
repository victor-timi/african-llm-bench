import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { costText } from "@/components/tokentax/taxFormat";
import { MEASURES, type MeasureKey } from "@/lib/taxMeasures";

/** The unit of the figures below it, as a badge with a ruler, so a scale is never bare text. */
export function UnitBadge({ measure = "ratio", tip, tipLabel }: { measure?: MeasureKey; tip?: string; tipLabel?: string }) {
  return (
    <Badge tone="accent" icon="ruler">
      {MEASURES[measure].label}
      {tip ? (
        <span tabIndex={0} role="img" aria-label={`${tipLabel ?? ""}: ${tip}`} data-tip={tip}
          className="tip-below -mr-1 ml-0.5 grid size-4.5 cursor-help place-items-center rounded-full bg-accent text-sm font-bold leading-none text-page outline-none focus-visible:ring-2 focus-visible:ring-accent">?</span>
      ) : null}
    </Badge>
  );
}

/** A cost figure, or a Local badge for a model with no list price. */
export function CostValue({ v }: { v: number | undefined }) {
  if (v === 0) return <Badge tone="neutral" icon="lock">{copy.tokenTax.local}</Badge>;
  return <>{costText(v)}</>;
}
