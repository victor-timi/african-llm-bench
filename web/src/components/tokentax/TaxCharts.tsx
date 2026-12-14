import { copy, fill } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { RankBars, rankBarsHeight, type BarDatum } from "@/components/charts/RankBars";
import { costText } from "@/components/tokentax/taxFormat";
import type { TokenTax } from "@/lib/tokenTax";
import { measured, type Measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;
const TAX = "var(--color-accent-fill)";
const COST = "var(--color-series-3)";

function bars(models: Measured[], lang: string, colour: string, pick: "ratio" | "usd"): BarDatum[] {
  return models.flatMap((m) => {
    const c = m.languages[lang];
    if (!c || c.ratio === null) return [];
    const value = pick === "ratio" ? c.ratio : c.usd_per_1k;
    const display = pick === "ratio" ? fill(t.ratio, { value: c.ratio.toFixed(2) }) : costText(c.usd_per_1k);
    return [{ key: m.model, label: m.label, value, display, colour, sub: m.org, detail: fill(t.perSentenceValue, { n: c.tokens_per_sentence.toFixed(1) }) }];
  }).sort((a, b) => a.value - b.value);
}

const asRows = (b: BarDatum[]) => b.map((d) => ({ key: d.key, label: d.label, value: d.display }));

/** The tax and its price for the picked language, side by side; hovering a model in one highlights it in both. */
export function TaxCharts({ data, lang, active, onHover }: { data: TokenTax; lang: string; active: string | null; onHover: (k: string | null) => void }) {
  const models = measured(data);
  const name = data.languages.find((l) => l.code === lang)?.name ?? "";
  const tax = bars(models, lang, TAX, "ratio");
  const cost = bars(models, lang, COST, "usd");
  const h = rankBarsHeight(models.length);
  const linked = { active, onHover };
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
      <ChartCard id="token-tax" title={t.chart} note={fill(t.note, { lang: name, n: models[0]?.sentences ?? 0 })} height={h} rows={asRows(tax)} swatch={TAX}>
        <RankBars data={tax} label={t.chart} {...linked} />
      </ChartCard>
      <ChartCard id="token-tax-cost" title={t.costChart} note={fill(t.costNote, { lang: name })} height={h} rows={asRows(cost)} swatch={COST}>
        <RankBars data={cost} label={t.costChart} {...linked} />
      </ChartCard>
    </div>
  );
}
