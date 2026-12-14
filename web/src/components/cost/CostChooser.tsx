import { useState } from "react";
import { costLabel } from "@/lib/costLabel";
import { copy, fill } from "@/copy/en";
import { ChartCard } from "@/components/charts/ChartCard";
import { ModelLegend } from "@/components/charts/ModelLegend";
import { CLOSED, CostPlot, OPEN } from "@/components/cost/CostPlot";
import { CostDetail } from "@/components/cost/CostDetail";
import { CostPicks } from "@/components/cost/CostPicks";
import { Select } from "@/components/ui/Select";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { useIsPhone } from "@/components/ui/useIsPhone";
import type { BoardFilters } from "@/lib/board";
import { costPoints, frontier, picks as pickModels } from "@/lib/costPicks";
import type { Leaderboard } from "@/lib/data";
import { formatUsd } from "@/lib/format";

const BUDGETS = ["any", "0.1", "0.5", "1", "3"] as const;
type Budget = (typeof BUDGETS)[number];
const LEGEND = [{ key: "open", label: copy.table.open, colour: OPEN }, { key: "closed", label: copy.table.closed, colour: CLOSED }];

/** Pick a language, a task and a budget; the plot fades what is over budget and the panel names the best, the best value and the best open model. */
export function CostChooser({ data }: { data: Leaderboard }) {
  const [lang, setLang] = useState("all");
  const [group, setGroup] = useState<BoardFilters["group"]>("all");
  const [budget, setBudget] = useState<Budget>("any");
  const [hidden, setHidden] = useState<Set<string>>(() => new Set());
  const [hover, setHover] = useState<string>();
  const [chosen, setChosen] = useState<string>();
  const phone = useIsPhone();

  const limit = budget === "any" ? Infinity : Number(budget);
  const all = costPoints(data, lang, group).filter((p) => !hidden.has(p.open ? "open" : "closed"));
  const line = frontier(all.filter((p) => p.m.usage.cost_per_1k <= limit));
  const picks = pickModels(all, limit);
  const focus = all.find((p) => p.m.name === (hover ?? chosen)) ?? picks.best;
  const toggle = (key: string) => setHidden((h) => { const n = new Set(h); if (n.has(key)) n.delete(key); else n.add(key); return n; });

  const langName = data.languages.find((l) => l.code === lang)?.name ?? copy.board.allLanguages;
  const groupName = group === "all" ? copy.groups.all : copy.groups[group];
  const langs = [{ key: "all", label: copy.board.allLanguages }, ...data.languages.map((l) => ({ key: l.code, label: l.name }))];
  const groups = [{ key: "all" as const, label: copy.groups.all }, ...data.groups.map((g) => ({ key: g, label: copy.groups[g] }))];
  const budgets = BUDGETS.map((b) => ({ key: b, label: b === "any" ? copy.cost.anyBudget : fill(copy.cost.under, { cost: formatUsd(Number(b)) }) }));
  const rows = all.map((p) => ({ key: p.m.name, label: p.m.label, value: `${p.y.toFixed(1)} · ${costLabel(p.m)}`, colour: p.open ? OPEN : CLOSED }));

  return (
    <MotionRoot>
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-3">
          <Select label={copy.board.language} value={lang} options={langs} onChange={setLang} />
          <Select label={copy.board.group} value={group} options={groups} onChange={setGroup} />
          <Select label={copy.cost.budget} value={budget} options={budgets} onChange={setBudget} />
        </div>
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <ChartCard id="score-vs-cost" title={copy.sections.cost.title} note={fill(copy.cost.note, { group: groupName, lang: langName })} height={phone ? 380 : 460} rows={rows}
            footer={<ModelLegend items={LEGEND} hidden={hidden} onToggle={toggle} toggleLabel={(g) => fill(copy.cost.toggle, { group: g })} />}>
            <CostPlot points={all} line={line} budget={limit} active={focus?.m.name} hovering={hover !== undefined} height={phone ? 380 : 460} onHover={setHover} onSelect={setChosen} />
          </ChartCard>
          <aside className="flex flex-col gap-4" aria-label={copy.cost.picksTitle}>
            <h3 className="eyebrow">{copy.cost.picksTitle}</h3>
            <CostPicks picks={picks} active={focus?.m.name} onSelect={setChosen} />
            {focus ? <CostDetail p={focus} data={data} /> : null}
          </aside>
        </div>
      </div>
    </MotionRoot>
  );
}
