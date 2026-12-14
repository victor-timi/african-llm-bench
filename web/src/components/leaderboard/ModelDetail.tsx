import type { ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Icon, type ICONS } from "@/components/Badge";
import { Crown } from "@/components/ui/Crown";
import { Meter } from "@/components/ui/Meter";
import { ScoreText } from "@/components/leaderboard/ScoreText";
import type { Leaderboard, ModelResult, Score } from "@/lib/data";
import { formatPct, formatScore, formatUsd } from "@/lib/format";

const d = copy.detail;
const ROW = "flex h-10 items-center gap-3 text-sm";

/** One panel card: a label heading and rows that share one height across every card. */
function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card flex flex-col gap-2 p-4">
      <h4 className="label">{title}</h4>
      {children}
    </section>
  );
}

/** A score per row on one line: name, bar, figure; the strongest row carries the crown. */
function Bars({ items }: { items: { key: string; label: string; score: Score }[] }) {
  const top = Math.max(...items.map((i) => i.score?.score ?? -1));
  return (
    <ul>
      {items.map((i) => {
        const v = i.score?.score ?? null;
        const best = v !== null && v === top && items.filter((x) => x.score?.score === top).length === 1;
        return (
          <li key={i.key} className={`${ROW} grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_auto]`}>
            <span className="whitespace-nowrap text-fg">{i.label}</span>
            <Meter value={v ?? 0} className="w-full" />
            <span className="flex min-w-16 items-center justify-end gap-1 tabular-nums text-fg">
              {best && <Crown label={d.strongest} />}
              <ScoreText score={i.score} className={best ? "tip-end font-semibold" : "tip-end"} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

type Fig = { icon: keyof typeof ICONS; label: string; value: string };

/** Cost and reliability as rows: an icon tile and the name, the figure on the right. */
function Figures({ rows }: { rows: Fig[] }) {
  return (
    <dl>
      {rows.map((f) => (
        <div key={f.label} className={`${ROW} justify-between`}>
          <dt className="flex items-center gap-2.5 whitespace-nowrap text-fg-muted">
            <span className="grid size-6 flex-none place-items-center rounded-md bg-accent-soft text-accent"><Icon name={f.icon} /></span>
            {f.label}
          </dt>
          <dd className="font-semibold tabular-nums text-fg">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The judge score as five dots, filled to the rounded score. */
function JudgeDots({ score }: { score: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`size-2 rounded-full ${i < Math.round(score) ? "bg-accent" : "bg-raised-2"}`} />)}
      </span>
      <span className="tabular-nums text-fg">{fill(d.judge, { score: score.toFixed(1) })}</span>
    </span>
  );
}

function Writing({ data, m }: { data: Leaderboard; m: ModelResult }) {
  return (
    <table className="w-full table-fixed text-left text-sm">
      <thead className="text-fg-muted">
        <tr className="h-8">
          <th className="w-[34%] font-normal">{copy.writing.language}</th>
          <th className="w-[36%] font-normal">{d.judgeColumn}</th>
          <th className="font-normal whitespace-nowrap">{d.rightLanguageColumn}</th>
        </tr>
      </thead>
      <tbody>
        {data.languages.map((l) => {
          const w = m.writing[l.code];
          return (
            <tr key={l.code} className="h-10">
              <td className="whitespace-nowrap text-fg">{l.name}</td>
              <td>{w?.judge != null ? <JudgeDots score={w.judge} /> : "–"}</td>
              <td>
                {w?.lang_match != null ? (
                  <span className="flex items-center gap-2"><Meter value={w.lang_match * 100} className="w-12" /><span className="tabular-nums text-fg">{formatPct(w.lang_match)}</span></span>
                ) : "–"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

/** Everything measured for one model as four matching cards: by language, by task, cost and reliability, and the writing judge. */
export function ModelDetail({ data, m, inSheet = false }: { data: Leaderboard; m: ModelResult; /** Two columns on a white page, for the dialog. */ inSheet?: boolean }) {
  const u = m.usage;
  const split = m.splits?.public && m.splits.heldout ? m.splits : null;
  const figures: Fig[] = [
    { icon: "coin", label: d.cost1k, value: formatUsd(u.cost_per_1k) },
    { icon: "coin", label: d.costAnswer, value: formatUsd(u.cost_per_1k / 1000) },
    { icon: "down", label: d.priceIn, value: formatUsd(m.price_in) },
    { icon: "up", label: d.priceOut, value: formatUsd(m.price_out) },
    { icon: "slash", label: d.noAnswer, value: `${u.no_answer_pct.toFixed(1)}%` },
    { icon: "think", label: d.thinkingTokens, value: Math.round(u.thinking_per_item).toLocaleString("en-GB") },
    ...(split ? [{ icon: "open", label: d.publicItems, value: formatScore(split.public) }, { icon: "lock", label: d.heldOutItems, value: formatScore(split.heldout) }] satisfies Fig[] : []),
  ];
  return (
    <div className={inSheet ? "grid grid-cols-1 gap-4 md:grid-cols-2 [&>*]:min-w-0" : "grid grid-cols-1 gap-3 bg-sunken p-3 sm:p-4 md:grid-cols-2 2xl:grid-cols-4"}>
      <Card title={d.languages}>
        <Bars items={data.languages.map((l) => ({ key: l.code, label: l.name, score: m.langs[l.code] ?? null }))} />
      </Card>
      <Card title={d.groups}>
        <Bars items={data.groups.map((g) => ({ key: g, label: copy.groups[g], score: m.groups[g] ?? null }))} />
      </Card>
      <Card title={copy.board.details}><Figures rows={figures} /></Card>
      <Card title={d.writing}><Writing data={data} m={m} /></Card>
    </div>
  );
}
