import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { TaxChip } from "@/components/tokentax/TaxChip";
import { dot } from "@/components/tokentax/taxFormat";
import type { Measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax.yearly;
const EXTRA = "var(--color-series-4)";

/** Dollars at cents below $100 and whole dollars above. */
export const usd = (v: number) => `$${v.toLocaleString("en-GB", { minimumFractionDigits: v < 100 ? 2 : 0, maximumFractionDigits: v < 100 ? 2 : 0 })}`;

interface Props { code: string; name: string; m: Measured; en: number; xx: number; top: number }

/** One language's year: the model, English against the language on one bar with the extra in its own colour, the tax as a heat chip and the extra a year as the headline. */
export function YearRow({ code, name, m, en, xx, top }: Props) {
  const enW = (en / top) * 100, extraW = (Math.max(xx - en, 0) / top) * 100;
  return (
    <li className="grid grid-cols-1 gap-4 rounded-[14px] bg-raised p-4 md:grid-cols-[13rem_minmax(0,1fr)_5rem_11rem] md:items-center md:gap-6">
      <div className="flex min-w-0 items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-2">
        <span className="flex items-center gap-2 font-semibold text-fg">
          <span className="grid h-7 min-w-7 flex-none place-items-center rounded-full bg-surface px-1.5 font-mono text-sm uppercase">{code}</span>{name}
        </span>
        <span className="inline-flex h-7 w-fit items-center gap-2 rounded-full bg-surface px-2.5 text-sm text-fg">
          <span className="size-2 flex-none rounded-full" style={{ background: dot(m) }} aria-hidden="true" />{m.label}
        </span>
      </div>
      <span className="md:hidden"><TaxChip value={en ? xx / en : null} /></span>
      </div>
      <div className="flex min-w-0 flex-col gap-1.5" role="img" aria-label={fill(t.barLabel, { en: usd(en), lang: name, xx: usd(xx) })}>
        <div className="flex h-4 overflow-hidden rounded-full bg-surface">
          <span className="h-full bg-fg-faint transition-[width] duration-(--dur-slow) ease-out-soft" style={{ width: `${enW}%` }} />
          <span className="h-full transition-[width] duration-(--dur-slow) ease-out-soft" style={{ width: `${extraW}%`, background: EXTRA }} />
        </div>
        <div className="flex items-center justify-between gap-3 text-sm tabular-nums">
          <span className="text-fg-muted">{fill(t.inEnglish, { v: usd(en) })}</span>
          <span className="font-semibold text-fg">{fill(t.inLang, { lang: name, v: usd(xx) })}</span>
        </div>
      </div>
      <span className="hidden md:block"><TaxChip value={en ? xx / en : null} /></span>
      <div className="flex items-center justify-between gap-2 md:flex-col md:items-end">
        <span className="figure text-3xl text-fg">+{usd(xx - en)}</span>
        <Badge tone="gold" icon="up">{fill(t.more, { pct: en ? Math.round(((xx - en) / en) * 100) : 0 })}</Badge>
      </div>
    </li>
  );
}
