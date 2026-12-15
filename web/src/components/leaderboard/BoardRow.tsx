import { AnimatePresence, motion } from "motion/react";
import { costLabel } from "@/lib/costLabel";
import type { MouseEvent } from "react";
import { Badge } from "@/components/Badge";
import { Meter } from "@/components/ui/Meter";
import { CompareToggle } from "@/components/leaderboard/CompareToggle";
import type { Column } from "@/lib/board";
import type { Leaderboard, ModelResult, Score } from "@/lib/data";
import { ModelCell } from "@/components/leaderboard/ModelCell";
import { ModelDetail } from "@/components/leaderboard/ModelDetail";
import { ScoreText } from "@/components/leaderboard/ScoreText";
import type { Sort } from "@/lib/board";
import { formatRange } from "@/lib/format";

/** What one model needs to draw itself on the board, as a table row. */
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

interface Props extends BoardItemProps {
  sort: Sort;
}

const ease = [0.2, 0.7, 0.2, 1] as const;
const cell = "fx border-y border-transparent px-2 py-3 align-top md:px-3 md:py-5 text-fg group-hover:bg-sunken";

/** One model's row and its detail panel; clicking anywhere on the row that is not a control opens the panel. */
export function BoardRow({ data, m, score, columns, sort, open, move, slot, full, onOpen, onCompare }: Props) {
  const range = formatRange(score);
  const onRow = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest("button, a, input, [data-tip]")) onOpen(); };
  const hot = (key: string) => (sort.key === key ? "bg-[color-mix(in_oklab,var(--color-accent-fill)_14%,var(--color-surface))]" : "bg-surface");
  return (
    <>
      <motion.tr layout="position" onClick={onRow} className="lift-row group cursor-pointer"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ layout: { duration: 0.45, ease }, duration: 0.25 }}>
        <ModelCell m={m} open={open} move={move} onToggle={onOpen} />
        <td className={`${cell} ${hot("score")}`}>
          <ScoreText score={score} className="figure text-2xl md:text-4xl" />
          {range ? <span className="ml-1.5 text-sm text-fg-faint">±{range}</span> : null}
          {score ? <Meter value={score.score} className="mt-2.5 w-24 md:w-40" colour={m.rank === 1 ? "var(--color-accent-fill)" : "var(--color-fg)"} /> : null}
        </td>
        {columns.map((c) => <td key={c.key} className={`${cell} ${hot(`col:${c.key}`)}`}><ScoreText score={c.score(m)} /></td>)}
        <td className={`${cell} ${hot("cost")}`}>{costLabel(m)}</td>
        <td className={`${cell} ${hot("noAnswer")}`}>
          {m.usage.no_answer_pct >= 5 ? <Badge tone="bad" icon="clock">{`${m.usage.no_answer_pct.toFixed(1)}%`}</Badge> : `${m.usage.no_answer_pct.toFixed(1)}%`}
        </td>
        <td className={`${cell} rounded-r-[var(--radius-card)] border-r bg-surface pr-4`}><CompareToggle label={m.label} slot={slot} full={full} onToggle={onCompare} /></td>
      </motion.tr>
      <tr aria-hidden={!open}>
        <td colSpan={columns.length + 5} className="p-0">
          <AnimatePresence initial={false}>
            {open ? (
              <motion.div key="detail" className="sticky left-0 w-[100cqw] overflow-hidden"
                initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease }}>
                <ModelDetail data={data} m={m} />
              </motion.div>
            ) : null}
          </AnimatePresence>
        </td>
      </tr>
    </>
  );
}
