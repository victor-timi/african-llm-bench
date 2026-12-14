import { useState } from "react";
import { copy, fill } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { RankBars, rankBarsHeight, type BarDatum } from "@/components/charts/RankBars";
import { LanguageChips } from "@/components/ui/LanguageChips";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { TaxCharts } from "@/components/tokentax/TaxCharts";
import { TaxPicks } from "@/components/tokentax/TaxPicks";
import { TaxYearly } from "@/components/tokentax/TaxYearly";
import { costText } from "@/components/tokentax/taxFormat";
import type { TokenTax } from "@/lib/tokenTax";
import { headline, measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;
const EXTRA = "var(--color-series-4)";

/** What the tax does to the bill for one language: the best picks, the tax and the cost side by side, and the extra paid over the same sentences in English. Every chart lights the same model. */
export function TaxCost({ data }: { data: TokenTax }) {
  const [lang, setLang] = useState(headline(data).mostTaxed?.code ?? data.languages[0]?.code ?? "");
  const [active, setActive] = useState<string | null>(null);
  const models = measured(data);
  const name = data.languages.find((l) => l.code === lang)?.name ?? "";
  const extra: BarDatum[] = models.flatMap((m) => {
    const c = m.languages[lang], en = m.languages[data.baseline];
    if (!c || !en || !c.usd_per_1k) return [];
    const v = c.usd_per_1k - en.usd_per_1k;
    return [{ key: m.model, label: m.label, sub: m.org, value: v, display: costText(v), colour: EXTRA, detail: fill(t.englishCostValue, { value: costText(en.usd_per_1k) }) }];
  }).sort((a, b) => a.value - b.value);
  return (
    <MotionRoot>
      <div className="flex flex-col gap-5">
        <div className="card p-4"><LanguageChips options={data.languages} value={lang} onPick={setLang} label={t.language} allCode="" /></div>
        <TaxPicks models={models} lang={lang} name={name} active={active} onSelect={setActive} />
        <TaxCharts data={data} lang={lang} active={active} onHover={setActive} />
        <ChartCard id="token-tax-extra" title={fill(t.extraTitle, { lang: name })} note={t.extraNote} height={rankBarsHeight(extra.length)}
          rows={extra.map((d) => ({ key: d.key, label: d.label, value: d.display }))} swatch={EXTRA}>
          <RankBars data={extra} label={fill(t.extraTitle, { lang: name })} active={active} onHover={setActive} />
        </ChartCard>
        <TaxYearly data={data} />
      </div>
    </MotionRoot>
  );
}
