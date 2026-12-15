import { useState } from "react";
import { ModelIdentity } from "@/components/ui/ModelIdentity";
import { ModelHead } from "@/components/ui/ModelHead";
import { LayoutGroup, motion } from "motion/react";
import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { Tabs } from "@/components/Tabs";
import { Meter } from "@/components/ui/Meter";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { type Leaderboard, type ModelResult } from "@/lib/data";
import { SortHeader } from "@/components/leaderboard/SortHeader";
import { formatPct, formatScore } from "@/lib/format";
import { ScrollTable } from "@/components/ui/ScrollTable";

const mark = (v: number | null) => (v === null ? "–" : v.toFixed(1));
const cell = "fx px-3 py-5 align-top whitespace-nowrap text-fg group-hover:bg-sunken";

type Col = "judge" | "fluency" | "correctness" | "naturalness" | "langMatch" | "tone" | "human";

/** The figure a column sorts by; missing values sort last. */
function value(m: ModelResult, lang: string, k: Col): number | null {
  const x = m.writing[lang];
  if (k === "judge") return m.cells.writing[lang]?.score ?? null;
  if (k === "langMatch") return x?.lang_match ?? null;
  if (k === "tone") return x?.tone_ratio ?? null;
  return x?.[k] ?? null;
}

/** Per language, each model's judge score and its parts, right-language share, Yorùbá tone marks and native rating; rows glide when the language changes. */
export function WritingPanel({ data }: { data: Leaderboard }) {
  const [lang, setLang] = useState(data.languages[0]?.code ?? "");
  const [sort, setSort] = useState<{ key: Col; flip: boolean }>({ key: "judge", flip: false });
  const onSort = (key: Col) => setSort((s) => (s.key === key ? { key, flip: !s.flip } : { key, flip: false }));
  const w = copy.writing;
  const byJudge = [...data.models].sort((a, b) => (b.cells.writing[lang]?.score ?? -1) - (a.cells.writing[lang]?.score ?? -1));
  const rank = new Map(byJudge.map((m, i) => [m.name, m.cells.writing[lang] ? i + 1 : null]));
  const models = [...byJudge].sort((a, b) => {
    const d = (value(b, lang, sort.key) ?? -1) - (value(a, lang, sort.key) ?? -1);
    return sort.flip ? -d : d;
  });
  const hot = (k: Col | "model") => (sort.key === k ? "bg-[color-mix(in_oklab,var(--color-accent-fill)_14%,var(--color-surface))]" : "bg-surface");
  const head: { k: Col; label: string }[] = [
    { k: "judge", label: w.judge }, { k: "fluency", label: w.fluency }, { k: "correctness", label: w.correctness }, { k: "naturalness", label: w.naturalness },
    { k: "langMatch", label: w.langMatch }, { k: "tone", label: w.tone }, { k: "human", label: w.human },
  ];

  return (
    <MotionRoot>
      <div className="flex flex-col gap-5">
        <Tabs label={w.language} options={data.languages.map((l) => ({ key: l.code, label: l.name }))} value={lang} onChange={setLang} />
        <ScrollTable>
          <table className="w-full min-w-[1080px] border-separate border-spacing-y-2 text-left">
            <thead className="table-head">
              <tr>
                <ModelHead count={models.length} />
                {head.map((h) => <SortHeader key={h.k} lead={h.k === "judge"} label={h.label} k={h.k} sort={sort} onSort={onSort} />)}
              </tr>
            </thead>
            <tbody>
              <LayoutGroup>
                {models.map((m) => {
                  const x = m.writing[lang];
                  const score = m.cells.writing[lang] ?? null;
                  return (
                    <motion.tr layout="position" transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} key={m.name} className="lift-row group">
                      <td className={`${cell} ${hot("model")} sticky left-0 z-1 rounded-l-[var(--radius-card)] pr-0 pl-3`}><ModelIdentity rank={rank.get(m.name) ?? null} label={m.label} org={m.org} /></td>
                      <td className={`${cell} ${hot("judge")}`}>
                        <span className="figure text-3xl">{formatScore(score)}</span>
                        {score ? <Meter value={score.score} className="mt-2.5 w-28" colour={rank.get(m.name) === 1 ? "var(--color-accent-fill)" : "var(--color-fg)"} /> : null}
                      </td>
                      <td className={`${cell} ${hot("fluency")}`}>{mark(x?.fluency ?? null)}</td>
                      <td className={`${cell} ${hot("correctness")}`}>{mark(x?.correctness ?? null)}</td>
                      <td className={`${cell} ${hot("naturalness")}`}>{mark(x?.naturalness ?? null)}</td>
                      <td className={`${cell} ${hot("langMatch")}`}>{formatPct(x?.lang_match ?? null)}</td>
                      <td className={`${cell} ${hot("tone")}`}>{lang === "yo" ? formatPct(x?.tone_ratio ?? null) : <span tabIndex={0} data-tip={w.toneOnlyYo}>–</span>}</td>
                      <td className={`${cell} ${hot("human")} rounded-r-[var(--radius-card)]`}>{x?.human != null ? mark(x.human) : <Badge tone="neutral" icon="clock">{w.notRated}</Badge>}</td>
                    </motion.tr>
                  );
                })}
              </LayoutGroup>
            </tbody>
          </table>
        </ScrollTable>
      </div>
    </MotionRoot>
  );
}
