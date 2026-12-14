import { useState } from "react";
import { copy } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { ModelMenu } from "@/components/progress/ModelMenu";
import { PickedTokens } from "@/components/progress/PickedTokens";
import { ProgressPlot, type Series } from "@/components/progress/ProgressPlot";
import { Segmented } from "@/components/ui/Segmented";
import { Select } from "@/components/ui/Select";
import { useLinePicks } from "@/components/progress/useLinePicks";
import { useIsPhone } from "@/components/ui/useIsPhone";
import { costPoints, frontier } from "@/lib/costPicks";
import { scoreSeries, withinRange, type RunRange } from "@/lib/changes";
import { SERIES_SLOTS, slotColour, type History, type Leaderboard } from "@/lib/data";

/** Slots past the palette draw in ink and rely on their name labels. */
const colour = (slot: number) => (slot < SERIES_SLOTS ? slotColour(slot) : "var(--color-fg)");

/** Each model's score at every run, overall or in one language, with quick picks and hover to follow one model. */
export function ProgressChart({ history, data }: { history: History; data: Leaderboard }) {
  const [view, setView] = useState("overall");
  const [range, setRange] = useState<RunRange>("all");
  const [focus, setFocus] = useState<string>();
  const phone = useIsPhone();
  const ranges: { key: RunRange; label: string }[] = [
    { key: "6m", label: copy.progress.months6 },
    { key: "1y", label: copy.progress.year },
    { key: "all", label: copy.progress.all },
  ];
  const options = [{ key: "overall", label: copy.progress.overall }, ...history.languages.map((l) => ({ key: l.code, label: l.name }))];
  const rows = withinRange(scoreSeries(history, view), range);
  const models = data.models.filter((m) => history.runs.some((r) => r.models.some((x) => x.name === m.name)));
  const { slots, toggle, set } = useLinePicks(models.slice(0, 5).map((m) => m.name));
  const pickModels = models.map((m) => ({ name: m.name, label: m.label, org: m.org, open: m.open_weights }));
  const valueNames = frontier(costPoints(data, view === "overall" ? "all" : view, "all")).slice(-8).map((p) => p.m.name);
  const pick = { models: pickModels, valueNames, slots, colour, onToggle: toggle, onSet: set, onFocus: setFocus };
  const series: Series[] = models.map((m) => ({ name: m.name, label: m.label, colour: m.name in slots ? colour(slots[m.name]) : undefined }));
  const first = rows[0];
  const last = rows[rows.length - 1];
  const table = series.filter((s) => s.colour).map((s) => ({ key: s.name, label: s.label, colour: s.colour as string, value: `${first?.[s.name] ?? "–"} → ${last?.[s.name] ?? "–"}` }));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 rounded-[18px] bg-sunken p-3">
        <div className="flex flex-wrap items-center gap-2">
          <Select label={copy.progress.view} value={view} options={options} onChange={setView} />
          <span className="order-3 sm:order-none"><Segmented label={copy.progress.range} value={range} options={ranges} onChange={setRange} /></span>
          <span className="ml-auto"><ModelMenu {...pick} /></span>
        </div>
        <PickedTokens models={pickModels} slots={slots} colour={colour} onRemove={toggle} onFocus={setFocus} />
      </div>
      <ChartCard id="progress-chart" title={copy.progress.chart} note={copy.progress.note} height={phone ? 360 : 440} rows={table}>
        <ProgressPlot rows={rows} series={series} height={phone ? 360 : 440} focus={focus} onFocus={setFocus} />
      </ChartCard>
    </div>
  );
}
