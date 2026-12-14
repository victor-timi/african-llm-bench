import { AnimatePresence, motion } from "motion/react";
import type { MouseEvent } from "react";
import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { CountUp } from "@/components/ui/CountUp";
import { Meter } from "@/components/ui/Meter";
import { CompareToggle } from "@/components/leaderboard/CompareToggle";
import { ModelDetail } from "@/components/leaderboard/ModelDetail";
import { ScoreText } from "@/components/leaderboard/ScoreText";
import type { Column } from "@/lib/board";
import { costLabel } from "@/lib/costLabel";
import type { Leaderboard, ModelResult, Score } from "@/lib/data";
import { formatRange } from "@/lib/format";

/** What one model needs to draw itself on the board, as a phone card or a table row. */
export interface BoardItemProps {
  data: Leaderboard;
  m: ModelResult;
  score: Score;
  columns: Column[];
  open: boolean;
  move: number | undefined;
  slot: number | undefined;
  full: boolean;
  onOpen: () => void;
  onCompare: () => void;
}

const ease = [0.2, 0.7, 0.2, 1] as const;

/** One model as a card on phones: rank, name and score on top, every column as a small figure below, details opening inside. */
export function BoardCard({ data, m, score, columns, open, move, slot, full, onOpen, onCompare }: BoardItemProps) {
  const range = formatRange(score);
  const onCard = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("button, a, input, [data-tip]")) onOpen(); };
  const figures = [
    ...columns.map((c) => ({ key: c.key, label: c.label, value: <ScoreText score={c.score(m)} /> })),
    { key: "cost", label: copy.table.cost, value: costLabel(m) },
    { key: "noAnswer", label: copy.table.noAnswer, value: `${m.usage.no_answer_pct.toFixed(1)}%` },
  ];
  return (
    <motion.li layout="position" onClick={onCard} className="flex cursor-pointer flex-col gap-4 rounded-(--radius-card) bg-surface p-4 shadow-card"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ layout: { duration: 0.45, ease }, duration: 0.25 }}>
      <div className="flex items-start gap-3">
        <span className={`numeral w-[2ch] flex-none text-right text-4xl ${m.rank === 1 ? "text-accent" : "text-fg"}`}>{m.rank === null ? "–" : <CountUp value={m.rank} />}</span>
        <button type="button" onClick={onOpen} aria-expanded={open} aria-label={fill(copy.board.expand, { model: m.label })}
          className="fx flex min-w-0 flex-1 flex-col rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-accent-fill">
          <span className="text-lg font-bold text-fg">{m.label}</span>
          <span className="text-fg-muted">{m.org}</span>
        </button>
        <div className="flex flex-none flex-col items-end">
          <ScoreText score={score} className="figure text-3xl" />
          {range ? <span className="text-sm text-fg-faint">±{range}</span> : null}
        </div>
      </div>
      {score ? <Meter value={score.score} className="w-full" colour={m.rank === 1 ? "var(--color-accent-fill)" : "var(--color-fg)"} /> : null}
      <div className="flex flex-wrap gap-1.5">
        <Badge tone={m.open_weights ? "ok" : "neutral"} icon={m.open_weights ? "open" : "lock"}>{m.open_weights ? copy.table.open : copy.table.closed}</Badge>
        {m.thinking ? <Badge tone="gold" icon="think">{copy.table.thinking}</Badge> : null}
        {move ? <Badge tone={move > 0 ? "ok" : "bad"} icon={move > 0 ? "up" : "down"}>{fill(move > 0 ? copy.progress.up : copy.progress.down, { n: Math.abs(move) })}</Badge> : null}
      </div>
      <dl className="grid grid-cols-3 gap-x-3 gap-y-3 border-t border-line pt-4">
        {figures.map((f) => (
          <div key={f.key} className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-sm font-semibold text-fg-muted">{f.label}</dt>
            <dd className="font-semibold text-fg tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex items-center justify-between border-t border-line pt-3">
        <button type="button" onClick={onOpen} aria-expanded={open}
          className="fx flex h-9 items-center gap-1.5 rounded-full px-3 -ml-3 text-sm font-semibold text-fg-muted outline-none hover:bg-raised hover:text-fg focus-visible:bg-raised">
          {copy.board.details}
          <svg viewBox="0 0 16 16" className={`size-4 transition-[rotate] duration-(--dur-base) ease-out-soft ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </button>
        <span className="flex items-center gap-2 text-sm font-semibold text-fg-muted">{copy.board.compare}<CompareToggle label={m.label} slot={slot} full={full} onToggle={onCompare} /></span>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div key="detail" className="-mx-4 -mb-4 overflow-hidden"
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
            <ModelDetail data={data} m={m} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.li>
  );
}
