import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { costText } from "@/components/tokentax/taxFormat";
import { MEASURES, type MeasureKey } from "@/lib/taxMeasures";

/** The unit of the figures below it, as a badge with a ruler, so a scale is never bare text. */
export function UnitBadge({ measure = "ratio" }: { measure?: MeasureKey }) {
  return <Badge tone="accent" icon="ruler">{MEASURES[measure].label}</Badge>;
}

/** A cost figure, or a Local badge for a model with no list price. */
export function CostValue({ v }: { v: number | undefined }) {
  if (v === 0) return <Badge tone="neutral" icon="lock">{copy.tokenTax.local}</Badge>;
  return <>{costText(v)}</>;
}
