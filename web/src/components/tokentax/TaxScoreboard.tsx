import { copy, fill } from "@/copy/en";
import { CountUp } from "@/components/ui/CountUp";
import { HeroScoreboard } from "@/components/ui/HeroScoreboard";
import { SpotlightCard, type SpotBar } from "@/components/ui/SpotlightCard";
import type { TokenTax } from "@/lib/tokenTax";
import { headline, ratioOf } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;

/** The Token tax hero's scoreboard: the most taxed language and the fairest tokenizer beside the count's figures. */
export function TaxScoreboard({ data }: { data: TokenTax }) {
  const h = headline(data);
  const top = Math.max(2, ...h.langs.map((l) => l.avg), ...(h.fairest ? h.codes.map((c) => ratioOf(h.fairest!, c) ?? 0) : []));
  const sentences = h.models[0]?.sentences ?? data.models[0]?.sentences ?? 0;
  const bar = (key: string, label: string, value: number): SpotBar => ({ key, label, text: `${value.toFixed(2)}x`, pct: (value / top) * 100 });
  const ratio = (v: number) => <><CountUp value={v} decimals={2} />x</>;
  const figures = [
    { label: t.figModels, value: h.models.length },
    { label: t.figLanguages, value: data.languages.length },
    { label: t.figSentences, value: sentences },
    { label: t.figAverage, value: h.overall, decimals: 2 },
  ];
  const fairAvg = h.fairest ? h.codes.reduce((s, c) => s + (ratioOf(h.fairest!, c) ?? 0), 0) / Math.max(h.codes.length, 1) : 0;
  return (
    <HeroScoreboard label={t.leaders} figuresTitle={t.theCount} figures={figures}>
      {h.mostTaxed ? (
        <SpotlightCard rank={1} kind="best" eyebrow={t.mostTaxed} title={h.mostTaxed.name} sub={fill(t.vsEnglish, { value: h.mostTaxed.avg.toFixed(2) })}
          figure={ratio(h.mostTaxed.avg)} barsLabel={t.eachLanguage} bars={h.langs.map((l) => bar(l.code, l.name, l.avg))} />
      ) : null}
      {h.fairest ? (
        <SpotlightCard rank={2} kind="value" eyebrow={t.fairest} title={h.fairest.label} sub={h.fairest.org}
          figure={ratio(fairAvg)} barsLabel={t.eachLanguage} bars={data.languages.map((l) => bar(l.code, l.name, ratioOf(h.fairest!, l.code) ?? 0))} />
      ) : null}
    </HeroScoreboard>
  );
}
