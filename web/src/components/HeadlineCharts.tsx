import { useState } from "react";
import { copy } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { RankBars, rankBarsHeight, type BarDatum } from "@/components/charts/RankBars";
import { MotionRoot } from "@/components/ui/MotionRoot";
import type { Leaderboard, Score } from "@/lib/data";
import { formatUsd } from "@/lib/format";
import { rangeTip } from "@/lib/rangeTip";

/** Room for every bar: names stay readable as models are added. */
const height = (count: number) => rankBarsHeight(count, 340);

function scoreBars(data: Leaderboard, pick: (m: Leaderboard["models"][number]) => Score, colour: string): BarDatum[] {
  return data.models
    .flatMap((m) => {
      const s = pick(m);
      if (!s) return [];
      return [{ key: m.name, label: m.label, value: s.score, display: s.score.toFixed(1), colour, sub: m.org, detail: rangeTip(s) ?? undefined }];
    })
    .sort((a, b) => b.value - a.value);
}

function costBars(data: Leaderboard, colour: string): BarDatum[] {
  return data.models
    .map((m) => ({ key: m.name, label: m.label, value: m.usage.cost_per_1k, display: formatUsd(m.usage.cost_per_1k), colour, sub: m.org }))
    .sort((a, b) => a.value - b.value);
}

const asRows = (bars: BarDatum[]) => bars.map((b) => ({ key: b.key, label: b.label, value: b.display }));

const OVERALL = "var(--color-accent-fill)";
const WRITING = "var(--color-series-1)";
const COST = "var(--color-series-3)";

/** The three charts under the hero; hovering a model in one highlights it in all three. */
export function HeadlineCharts({ data }: { data: Leaderboard }) {
  const [active, setActive] = useState<string | null>(null);
  const overall = scoreBars(data, (m) => m.overall, OVERALL);
  const writing = scoreBars(data, (m) => m.groups.writing, WRITING);
  const cost = costBars(data, COST);
  const h = height(data.models.length);
  const linked = { active, onHover: setActive };
  return (
    <MotionRoot>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
        <ChartCard id="overall" title={copy.headline.overall.title} note={copy.headline.overall.note} height={h} rows={asRows(overall)} swatch={OVERALL}>
          <RankBars data={overall} domain={[0, 100]} label={copy.headline.overall.title} {...linked} />
        </ChartCard>
        <ChartCard id="writing-quality" title={copy.headline.writing.title} note={copy.headline.writing.note} height={h} rows={asRows(writing)} swatch={WRITING}>
          <RankBars data={writing} domain={[0, 100]} label={copy.headline.writing.title} {...linked} />
        </ChartCard>
        <ChartCard id="cost-per-answer" title={copy.headline.cost.title} note={copy.headline.cost.note} height={h} rows={asRows(cost)} swatch={COST}>
          <RankBars data={cost} label={copy.headline.cost.title} {...linked} />
        </ChartCard>
      </div>
    </MotionRoot>
  );
}
