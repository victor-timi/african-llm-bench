import { AnimatePresence, LayoutGroup } from "motion/react";
import { ModelHead } from "@/components/ui/ModelHead";
import { copy } from "@/copy/en";
import { BoardRow } from "@/components/leaderboard/BoardRow";
import { SortHeader } from "@/components/leaderboard/SortHeader";
import type { useBoard } from "@/components/leaderboard/useBoard";
import { viewScore } from "@/lib/board";
import type { Leaderboard } from "@/lib/data";
import { ScrollTable } from "@/components/ui/ScrollTable";

interface Props {
  data: Leaderboard;
  board: ReturnType<typeof useBoard>;
  moves: Record<string, number>;
}

/** The table on wider screens (model, score for the chosen view, one column per language or task, cost, no answer, compare), and cards with a sort picker on phones. */
export function BoardTable({ data, board, moves }: Props) {
  const { columns, rows, sort, sortBy, filters, open, toggleOpen, compare } = board;
  return (
    <>
    <ScrollTable className="@container">
      <table className="w-full min-w-[980px] border-separate border-spacing-y-2 text-left text-base">
        <thead className="table-head">
          <tr>
            <ModelHead count={rows.length} />
            <SortHeader lead label={copy.board.score} k="score" sort={sort} onSort={sortBy} />
            {columns.map((c) => <SortHeader key={c.key} code={c.key.length <= 3 ? c.key : undefined} label={c.label} k={`col:${c.key}`} sort={sort} onSort={sortBy} />)}
            <SortHeader label={copy.table.cost} k="cost" sort={sort} onSort={sortBy} />
            <SortHeader label={copy.table.noAnswer} k="noAnswer" sort={sort} onSort={sortBy} />
            <th className="px-3 font-semibold">{copy.board.compare}</th>
          </tr>
        </thead>
        <tbody>
          <LayoutGroup>
            <AnimatePresence initial={false}>
              {rows.map((m) => (
                <BoardRow key={m.name} data={data} m={m} score={viewScore(m, filters.lang, filters.group)} columns={columns} sort={sort}
                  open={open.has(m.name)} move={moves[m.name]} slot={compare.slots[m.name]} full={compare.full}
                  onOpen={() => toggleOpen(m.name)} onCompare={() => compare.toggle(m.name)} />
              ))}
            </AnimatePresence>
          </LayoutGroup>
        </tbody>
      </table>
    </ScrollTable>
    </>
  );
}
