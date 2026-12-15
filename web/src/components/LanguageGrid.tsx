import { useState } from "react";
import { ModelHead } from "@/components/ui/ModelHead";
import { copy } from "@/copy/en";
import { Tabs } from "@/components/Tabs";
import { ScoreText } from "@/components/leaderboard/ScoreText";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { type GroupKey, type Leaderboard, type ModelResult, type Score } from "@/lib/data";
import { ScrollTable } from "@/components/ui/ScrollTable";

type View = "all" | GroupKey;

const pick = (m: ModelResult, view: View, lang: string): Score => (view === "all" ? m.langs[lang] : m.cells[view][lang]) ?? null;

const STEPS = [40, 50, 60, 70, 80, 90];

/** Seven steps of one hue, below 40 up to 90 and over; each step has its own ink so every number stays readable. */
function cellStyle(score: Score) {
  if (!score) return { background: "var(--color-raised)", color: "var(--color-fg-muted)" };
  const step = STEPS.filter((t) => score.score >= t).length + 1;
  return { background: `var(--color-heat-${step})`, color: `var(--color-on-heat-${step})` };
}

const mean = (m: ModelResult, view: View, langs: string[]) => {
  const vals = langs.map((l) => pick(m, view, l)?.score).filter((v): v is number => v !== undefined);
  return vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : -1;
};

/** Model by language heatmap with a tab per task group; hovering a cell rings it in the accent and lights its row and column names. */
export function LanguageGrid({ data }: { data: Leaderboard }) {
  const [view, setView] = useState<View>("all");
  const [hover, setHover] = useState<{ row: string; col: string } | null>(null);
  const options = [{ key: "all" as View, label: copy.groups.all }, ...data.groups.map((g) => ({ key: g as View, label: copy.groups[g] }))];
  const codes = data.languages.map((l) => l.code);
  const models = [...data.models].sort((a, b) => mean(b, view, codes) - mean(a, view, codes));

  return (
    <MotionRoot>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs label={copy.sections.languages.title} options={options} value={view} onChange={setView} />
          <div className="flex items-center gap-3 text-sm text-fg-muted" aria-hidden="true">
            <span className="figure">0</span>
            <span className="flex h-3 w-48 gap-0.5">
              {[1, 2, 3, 4, 5, 6, 7].map((i) => <span key={i} className="flex-1 first:rounded-l-full last:rounded-r-full" style={{ background: `var(--color-heat-${i})` }} />)}
            </span>
            <span className="figure">100</span>
          </div>
        </div>
        <ScrollTable className="card pt-3" onMouseLeave={() => setHover(null)} tableClassName="w-full min-w-[760px] border-separate border-spacing-1 text-left" backdrop="surface" head={<>
              <tr className="table-head">
                <ModelHead count={models.length} />
                {data.languages.map((l) => <th key={l.code} className={`fx px-3 py-2 font-semibold ${hover?.col === l.code ? "bg-accent-fill! text-on-accent" : ""}`}>{l.name}</th>)}
              </tr>
</>}>
            <tbody>
              {models.map((m) => (
                <tr key={m.name}>
                  <td className={`fx sticky left-0 z-1 w-36 rounded-sm bg-surface py-2 pr-3 pl-4 text-sm leading-tight font-semibold md:w-auto md:text-base md:font-bold ${hover?.row === m.name ? "text-accent" : "text-fg"}`}>{m.label}</td>
                  {data.languages.map((l) => {
                    const s = pick(m, view, l.code);
                    return (
                      <td key={l.code} onMouseEnter={() => setHover({ row: m.name, col: l.code })}
                        className={`figure h-14 rounded-[3px] px-3 text-xl transition-[background-color,color,box-shadow] duration-(--dur-slow) ease-out-soft ${hover?.row === m.name && hover.col === l.code ? "relative z-1 shadow-[0_0_0_2px_var(--color-surface),0_0_0_4px_var(--color-accent),0_12px_24px_-8px_var(--color-edge)]" : ""}`} style={cellStyle(s)}>
                        <ScoreText score={s} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
</ScrollTable>
      </div>
    </MotionRoot>
  );
}
