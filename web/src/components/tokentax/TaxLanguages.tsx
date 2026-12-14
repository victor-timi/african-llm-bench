import { useState } from "react";
import { copy, fill } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { RankBars, rankBarsHeight, type BarDatum } from "@/components/charts/RankBars";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { TaxGrid } from "@/components/tokentax/TaxGrid";
import { UnitBadge } from "@/components/tokentax/TaxBadges";
import { SectionHead } from "@/components/ui/SectionHead";
import type { TokenTax } from "@/lib/tokenTax";
import { Tabs } from "@/components/Tabs";
import { MEASURE_KEYS, MEASURES, fairer, type MeasureKey } from "@/lib/taxMeasures";
import { languageAverage, measured, valueOf } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;

/** The heat grid of every model in every language, then one ranked chart per language, most taxed language first; hovering a model lights it in every chart. */
export function TaxLanguages({ data }: { data: TokenTax }) {
  const [active, setActive] = useState<string | null>(null);
  const [measure, setMeasure] = useState<MeasureKey>("ratio");
  const ms = MEASURES[measure];
  const models = measured(data);
  const langs = [...data.languages].sort((a, b) => languageAverage(data, b.code) - languageAverage(data, a.code));
  const h = rankBarsHeight(models.length);
  return (
    <MotionRoot>
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-5">
          <Tabs label={t.measure} options={MEASURE_KEYS.map((k) => ({ key: k, label: MEASURES[k].label }))} value={measure} onChange={setMeasure} />
          <TaxGrid data={data} measure={measure} />
        </div>
        <div className="flex flex-col gap-5">
        <SectionHead eyebrow={t.chartsEyebrow} title={t.chartsTitle} note={t.measureNotes[measure]}><UnitBadge measure={measure} /></SectionHead>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          {langs.map((l, i) => {
            const bars: BarDatum[] = models.flatMap((m) => {
              const v = valueOf(m, l.code, measure);
              const c = m.languages[l.code];
              return v !== null && c ? [{ key: m.model, label: m.label, sub: m.org, value: v, display: ms.format(v), colour: `var(--color-series-${(i % 4) + 1})`, detail: fill(t.perSentenceValue, { n: c.tokens_per_sentence.toFixed(1) }) }] : [];
            }).sort((a, b) => fairer(measure)(a.value, b.value));
            return (
              <ChartCard key={l.code} id={`tax-${l.code}`} title={l.name} note={t.fairestFirst} height={h}
                rows={bars.map((d) => ({ key: d.key, label: d.label, value: d.display }))} swatch={`var(--color-series-${(i % 4) + 1})`}>
                <RankBars data={bars} label={l.name} active={active} onHover={setActive} domain={measure === "ratio" ? [0, 3] : undefined} />
              </ChartCard>
            );
          })}
        </div>
        </div>
      </div>
    </MotionRoot>
  );
}
