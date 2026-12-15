import { Crown } from "@/components/ui/Crown";
import { MEASURES, heatStep, type MeasureKey } from "@/lib/taxMeasures";

/** One measure as a fixed-width neutral chip on one line, its heat step as a dot; the fairest in its language wears the crown. */
export function TaxChip({ value, measure = "ratio", crown, size = "md" }: { value: number | null; measure?: MeasureKey; crown?: string; size?: "md" | "sm" }) {
  return (
    <span className={`figure inline-flex flex-none items-center gap-1.5 tabular-nums ${size === "sm" ? "h-7 w-[4.5rem] rounded-full px-2.5 text-sm" : "h-8 w-[5.25rem] rounded-lg px-2 text-sm md:h-9 md:w-24 md:px-2.5 md:text-base"} bg-raised ${value === null ? "text-fg-muted" : "text-fg"}`}>
      {value === null ? null : <span className="size-2.5 flex-none rounded-full shadow-[inset_0_0_0_1px_var(--color-line-strong)] transition-[background-color] duration-(--dur-slow) ease-out-soft" style={{ background: `var(--color-heat-${heatStep(measure, value)})` }} aria-hidden="true" />}
      {value === null ? "–" : MEASURES[measure].format(value)}
      {crown ? <Crown label={crown} ink /> : null}
    </span>
  );
}
