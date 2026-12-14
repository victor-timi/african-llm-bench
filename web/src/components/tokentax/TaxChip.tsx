import { Crown } from "@/components/ui/Crown";
import { MEASURES, type MeasureKey } from "@/lib/taxMeasures";
import { heatStyle } from "@/lib/tokenTaxStats";

/** One measure as a fixed-width heat chip on one line; the fairest in its language wears the crown. */
export function TaxChip({ value, measure = "ratio", crown, size = "md" }: { value: number | null; measure?: MeasureKey; crown?: string; size?: "md" | "sm" }) {
  return (
    <span className={`figure inline-flex flex-none items-center gap-1.5 tabular-nums ${size === "sm" ? "h-7 w-[4.5rem] rounded-full px-2.5 text-sm" : "h-9 w-24 rounded-lg px-2.5 text-base"} transition-[background-color,color] duration-(--dur-slow) ease-out-soft`}
      style={heatStyle(value, measure)}>
      {value === null ? "–" : MEASURES[measure].format(value)}
      {crown ? <Crown label={crown} ink /> : null}
    </span>
  );
}
