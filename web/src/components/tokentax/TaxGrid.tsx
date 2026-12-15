import { useState } from "react";
import { ModelHead } from "@/components/ui/ModelHead";
import { copy, fill } from "@/copy/en";
import { Crown } from "@/components/ui/Crown";
import { UnitBadge } from "@/components/tokentax/TaxBadges";
import { SectionHead } from "@/components/ui/SectionHead";
import type { TokenTax } from "@/lib/tokenTax";
import { MEASURES, fairer, type MeasureKey } from "@/lib/taxMeasures";
import { fairestIn, heatStyle, measured, modelAverage, valueOf } from "@/lib/tokenTaxStats";
import { ScrollTable } from "@/components/ui/ScrollTable";

const t = copy.tokenTax;

/** Model by language heatmap of the tax, fairest model on top, a crown on the fairest in each language; hovering a cell rings it in the accent and lights its row and column names. */
export function TaxGrid({ data, measure }: { data: TokenTax; measure: MeasureKey }) {
  const [hover, setHover] = useState<{ row: string; col: string } | null>(null);
  const codes = data.languages.map((l) => l.code);
  const ms = MEASURES[measure];
  const models = [...measured(data)].sort((a, b) => fairer(measure)(modelAverage(a, codes, measure) ?? Infinity, modelAverage(b, codes, measure) ?? Infinity));
  const cols = [...data.languages, { code: "avg", name: t.average }];
  return (
    <div className="flex flex-col gap-5">
      <SectionHead eyebrow={t.gridEyebrow} title={t.gridTitle} note={t.measureNotes[measure]}>
        <UnitBadge measure={measure} />
        <div className="flex items-center gap-3 text-sm text-fg-muted" aria-hidden="true">
          <span className="figure">{ms.legend[0]}</span>
          <span className="flex h-3 w-48 gap-0.5">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className="flex-1 first:rounded-l-full last:rounded-r-full" style={{ background: `var(--color-heat-${i})` }} />)}
          </span>
          <span className="figure">{ms.legend[1]}</span>
        </div>
      </SectionHead>
      <ScrollTable className="card pt-3" onMouseLeave={() => setHover(null)} tableClassName="w-full min-w-[760px] table-fixed border-separate border-spacing-1 text-left" colgroup={<colgroup><col className="w-36 md:w-56" />{cols.map((c) => <col key={c.code} />)}</colgroup>} backdrop="surface" head={<>
            <tr className="table-head">
              <ModelHead count={models.length} />
              {cols.map((l) => <th key={l.code} className={`fx px-3 py-2 font-semibold ${hover?.col === l.code ? "bg-accent-fill! text-on-accent" : ""}`}>{l.name}</th>)}
            </tr>
</>}>
          <tbody>
            {models.map((m) => (
              <tr key={m.model}>
                <td className={`fx sticky left-0 z-1 rounded-sm bg-surface py-2 pr-3 pl-4 ${hover?.row === m.model ? "text-accent" : "text-fg"}`}>
                  <span className="flex flex-col"><span className="font-bold">{m.label}</span><span className="text-sm text-fg-muted">{m.org}</span></span>
                </td>
                {cols.map((l) => {
                  const r = l.code === "avg" ? modelAverage(m, codes, measure) : valueOf(m, l.code, measure);
                  const crown = l.code !== "avg" && fairestIn(data, l.code, measure).includes(m.model);
                  return (
                    <td key={l.code} onMouseEnter={() => setHover({ row: m.model, col: l.code })}
                      className={`figure h-14 rounded-[3px] px-3 text-xl transition-[background-color,color,box-shadow] duration-(--dur-slow) ease-out-soft ${hover?.row === m.model && hover.col === l.code ? "relative z-1 shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-accent),0_12px_24px_-8px_var(--color-edge)]" : ""}`} style={heatStyle(r, measure)}>
                      <span className="flex items-center gap-1.5">{r === null ? "–" : ms.format(r)}{crown ? <Crown label={fill(t.fairestIn, { lang: l.name })} ink /> : null}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
</ScrollTable>
    </div>
  );
}
