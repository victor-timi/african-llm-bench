import { copy, fill } from "@/copy/en";
import { PickIcon, type PickKind } from "@/components/ui/PickIcon";
import { costText } from "@/components/tokentax/taxFormat";
import type { Measured } from "@/lib/tokenTaxStats";

interface Pick { kind: PickKind; title: string; m: Measured | undefined; figure: string }

/** The three answers for one language: least tax, cheapest paid model and cheapest open model; picking one lights it in the charts. */
export function TaxPicks({ models, lang, name, active, onSelect }: { models: Measured[]; lang: string; name: string; active: string | null; onSelect: (k: string | null) => void }) {
  const t = copy.tokenTax;
  const by = (f: (m: Measured) => number, list = models) => [...list].sort((a, b) => f(a) - f(b))[0];
  const ratio = (m: Measured) => m.languages[lang]?.ratio ?? Infinity;
  const usd = (m: Measured) => m.languages[lang]?.usd_per_1k || Infinity;
  const fair = by(ratio);
  const cheap = by(usd);
  const open = by(usd, models.filter((m) => m.open_weights));
  const picks: Pick[] = [
    { kind: "best", title: fill(t.leastTax, { lang: name }), m: fair, figure: fair ? fill(t.ratio, { value: ratio(fair).toFixed(2) }) : "" },
    { kind: "value", title: fill(t.cheapest, { lang: name }), m: cheap, figure: cheap ? costText(usd(cheap)) : "" },
    { kind: "open", title: fill(t.cheapestOpen, { lang: name }), m: open, figure: open ? costText(usd(open)) : "" },
  ];
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {picks.map((p) => p.m ? (
        <button key={p.kind} type="button" onClick={() => onSelect(active === p.m!.model ? null : p.m!.model)} aria-pressed={active === p.m.model}
          className={`fx flex min-h-22 w-full items-center gap-3 rounded-[14px] px-4 py-3 text-left outline-none ${active === p.m.model ? "bg-surface shadow-card" : "bg-raised hover:bg-raised-2 focus-visible:bg-raised-2"}`}>
          <PickIcon kind={p.kind} on={active === p.m.model} />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="label text-fg-faint">{p.title}</span>
            <span className="font-semibold text-fg">{p.m.label}</span>
            <span className="text-sm text-fg-muted">{p.m.org}</span>
          </span>
          <span className="numeral numeral-sm flex-none text-fg">{p.figure}</span>
        </button>
      ) : null)}
    </div>
  );
}
