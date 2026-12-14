import { copy, fill } from "@/copy/en";

interface Entry {
  payload?: { label?: string; display?: string; sub?: string; detail?: string; colour?: string };
}

interface Props {
  active?: boolean;
  payload?: Entry[];
  /** What the value measures, in the card's header. */
  metric?: string;
  rank?: { n: number; total: number };
}

/** The hover card for every chart, inverse so it reads over any mark: the measure and rank, then the model with its value, then its maker and margin. */
export function ChartTooltip({ active, payload, metric, rank }: Props) {
  const point = active ? payload?.[0]?.payload : undefined;
  if (!point) return null;
  return (
    <div className="fade-in flex w-68 flex-col gap-2 rounded-xl bg-fg px-3.5 py-3 text-sm text-page shadow-[var(--shadow-float)]">
      {metric || rank ? (
        <div className="flex items-center justify-between gap-3 font-mono text-page/60">
          <span>{metric}</span>
          {rank ? <span className="flex-none">{fill(copy.headline.rank, rank)}</span> : null}
        </div>
      ) : null}
      <div className="flex items-center gap-2.5">
        <span className="size-2.5 flex-none rounded-full ring-2 ring-page/25" style={{ background: point.colour }} aria-hidden="true" />
        <span className="min-w-0 flex-1 font-semibold">{point.label}</span>
        <span className="figure flex-none text-xl">{point.display}</span>
      </div>
      {point.sub || point.detail ? (
        <div className="flex items-center justify-between gap-3 pl-5 text-page/65">
          <span>{point.sub}</span>
          {point.detail ? <span className="text-right whitespace-pre-line">{point.detail}</span> : null}
        </div>
      ) : null}
    </div>
  );
}
