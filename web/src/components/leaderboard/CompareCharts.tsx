import { Bar, BarChart, CartesianGrid, PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { copy } from "@/copy/en";
import { ModelLegend } from "@/components/charts/ModelLegend";
import { ProgressTooltip } from "@/components/progress/ProgressTooltip";
import { slotColour, type Leaderboard, type ModelResult, type Score } from "@/lib/data";
import { reducedMotion } from "@/lib/motion";

interface Props {
  data: Leaderboard;
  picked: { m: ModelResult; slot: number }[];
}

const tick = { fill: "var(--color-fg)", fontSize: 13, fontFamily: "var(--font-body)" };
const round = (s: Score | undefined) => (s ? Math.round(s.score * 10) / 10 : null);

/** A radar by language and grouped bars by task for the picked models, each in its compare colour. */
export function CompareCharts({ data, picked }: Props) {
  const byLang = data.languages.map((l) => ({ label: l.name, ...Object.fromEntries(picked.map(({ m }) => [m.name, round(m.langs[l.code])])) }));
  const byGroup = data.groups.map((g) => ({ label: copy.groups[g], ...Object.fromEntries(picked.map(({ m }) => [m.name, round(m.groups[g])])) }));
  const legend = picked.map(({ m, slot }) => ({ key: m.name, label: m.label, colour: slotColour(slot) }));
  const animate = !reducedMotion();
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <figure className="card flex flex-col gap-3 pt-4">
        <h3 className="title">{copy.compare.radar}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={byLang} outerRadius="72%">
              <PolarGrid stroke="var(--color-line-strong)" />
              <PolarAngleAxis dataKey="label" tick={tick} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip content={<ProgressTooltip plain />} isAnimationActive={false} />
              {picked.map(({ m, slot }) => (
                <Radar key={m.name} dataKey={m.name} name={m.label} stroke={slotColour(slot)} strokeWidth={2} fill={slotColour(slot)} fillOpacity={0.12}
                  isAnimationActive={animate} animationDuration={700} />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <ModelLegend items={legend} />
      </figure>
      <figure className="card flex flex-col gap-3 pt-4">
        <h3 className="title">{copy.compare.groups}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byGroup} layout="vertical" margin={{ top: 0, right: 16, bottom: 0, left: 0 }} barGap={2} barCategoryGap={10}>
              <CartesianGrid stroke="var(--color-line)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ ...tick, fontFamily: "var(--font-mono)" }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="label" width={110} tick={tick} axisLine={false} tickLine={false} />
              <Tooltip cursor={false} content={<ProgressTooltip plain />} isAnimationActive={false} />
              {picked.map(({ m, slot }) => (
                <Bar key={m.name} dataKey={m.name} name={m.label} fill={slotColour(slot)} barSize={9} radius={[0, 4, 4, 0]} isAnimationActive={animate} animationDuration={700} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ModelLegend items={legend} />
      </figure>
    </div>
  );
}
