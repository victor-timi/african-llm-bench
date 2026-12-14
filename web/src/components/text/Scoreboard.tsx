import { copy } from "@/copy/en";
import { costLabel } from "@/lib/costLabel";
import { languageHighlights } from "@/lib/highlights";
import type { Leaderboard } from "@/lib/data";
import { CountUp } from "@/components/ui/CountUp";
import { HeroScoreboard } from "@/components/ui/HeroScoreboard";
import { SpotlightCard } from "@/components/ui/SpotlightCard";

/** The Text hero's scoreboard: the best overall and best open model beside the run's figures. */
export function Scoreboard({ data }: { data: Leaderboard }) {
  const picks = languageHighlights(data, "all").filter((h) => h.lens === "top" || h.lens === "open");
  const perModel = data.models[0]?.usage.items ?? 0;
  const answers = data.models.reduce((sum, m) => sum + m.usage.items, 0);
  const figures = [
    { label: copy.hero.statModels, value: data.models.length },
    { label: copy.hero.statLanguages, value: data.languages.length },
    { label: copy.hero.statTasks, value: Object.keys(data.items_per_task).length },
    { label: copy.hero.statItems, value: perModel },
    { label: copy.hero.statAnswers, value: answers },
  ];
  return (
    <HeroScoreboard label={copy.text.leaders} figuresTitle={copy.text.theRun} figures={figures}>
      {picks.map((h, i) => (
        <SpotlightCard key={h.lens} rank={i + 1} kind={h.lens === "top" ? "best" : "open"} eyebrow={copy.text.lens[h.lens]} title={h.label}
          sub={`${h.org} · ${costLabel(h.model)}${copy.text.perThousand}`} figure={<CountUp value={h.score} decimals={1} />} barsLabel={copy.text.byLanguage}
          bars={data.languages.map((l) => { const s = h.model.langs[l.code]?.score ?? 0; return { key: l.code, label: l.name, text: s.toFixed(1), pct: s }; })} />
      ))}
    </HeroScoreboard>
  );
}
