import { copy } from "@/copy/en";
import { Badge, Icon, type ICONS } from "@/components/Badge";
import { costText } from "@/components/tokentax/taxFormat";
import { MEASURES, type MeasureKey } from "@/lib/taxMeasures";

export interface UnitHelp { title: string; lines: { icon: keyof typeof ICONS; text: string }[] }

/** The unit of the figures below it, as a badge with a ruler, so a scale is never bare text; an optional help mark opens a card that explains it. */
export function UnitBadge({ measure = "ratio", help }: { measure?: MeasureKey; help?: UnitHelp }) {
  return (
    <span className="group/help relative inline-flex">
      <Badge tone="accent" icon="ruler">
        {MEASURES[measure].label}
        {help ? (
          <span tabIndex={0} role="button" aria-label={help.title} aria-describedby="unit-help"
            className="fx -mr-1 ml-0.5 grid size-5 cursor-help place-items-center rounded-full bg-accent text-sm font-bold leading-none text-page outline-none focus-visible:ring-2 focus-visible:ring-accent">?</span>
        ) : null}
      </Badge>
      {help ? (
        <span id="unit-help" role="tooltip"
          className="pointer-events-none invisible absolute top-[calc(100%+0.5rem)] left-0 z-30 flex w-[min(20rem,calc(100vw-2.5rem))] translate-y-1 flex-col gap-3 rounded-[18px] bg-surface p-4 text-left whitespace-normal opacity-0 shadow-[var(--shadow-float)] transition-[opacity,translate,visibility] duration-(--dur-base) ease-out-soft group-hover/help:visible group-hover/help:translate-y-0 group-hover/help:opacity-100 group-focus-within/help:visible group-focus-within/help:translate-y-0 group-focus-within/help:opacity-100">
          <span className="flex items-center gap-2.5">
            <span className="tile grid size-8 flex-none place-items-center rounded-[10px]"><Icon name="ruler" className="size-4" /></span>
            <span className="font-semibold text-fg">{help.title}</span>
          </span>
          <span className="flex flex-col gap-2">
            {help.lines.map((l) => (
              <span key={l.text} className="flex items-start gap-2.5 text-sm leading-snug text-fg">
                <span className="mt-0.5 grid size-5 flex-none place-items-center rounded-full bg-accent-soft text-accent"><Icon name={l.icon} className="size-3" /></span>
                {l.text}
              </span>
            ))}
          </span>
        </span>
      ) : null}
    </span>
  );
}

/** A cost figure, or a Local badge for a model with no list price. */
export function CostValue({ v }: { v: number | undefined }) {
  if (v === 0) return <Badge tone="neutral" icon="lock">{copy.tokenTax.local}</Badge>;
  return <>{costText(v)}</>;
}
