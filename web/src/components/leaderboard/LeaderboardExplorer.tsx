import { NoMatchPanel } from "@/components/leaderboard/NoMatchPanel";
import { useState } from "react";
import { copy } from "@/copy/en";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { BoardTable } from "@/components/leaderboard/BoardTable";
import { CompareDialog } from "@/components/leaderboard/CompareDialog";
import { CompareTray } from "@/components/leaderboard/CompareTray";
import { FilterBar } from "@/components/leaderboard/FilterBar";
import { LanguageMap } from "@/components/leaderboard/LanguageMap";
import { useBoard } from "@/components/leaderboard/useBoard";
import { rankMovesByName } from "@/lib/changes";
import type { History, Leaderboard } from "@/lib/data";

/** The interactive leaderboard: pinned filters, the sortable table with detail rows, and compare. */
export function LeaderboardExplorer({ data, history }: { data: Leaderboard; history: History | null }) {
  const board = useBoard(data);
  const [comparing, setComparing] = useState(false);
  const moves = rankMovesByName(history);
  const picked = data.models.flatMap((m) => (m.name in board.compare.slots ? [{ m, slot: board.compare.slots[m.name] }] : []))
    .sort((a, b) => a.slot - b.slot);

  return (
    <MotionRoot>
      <div className="flex flex-col gap-4">
        <LanguageMap data={data} lang={board.filters.lang} onPick={(c) => board.set("lang", c)} />
        <FilterBar data={data} filters={board.filters} set={board.set} reset={board.reset} shown={board.rows.length} />
        {board.rows.length ? <BoardTable data={data} board={board} moves={moves} /> : (
          <NoMatchPanel onReset={board.reset} />
        )}
      </div>
      <CompareTray picked={picked} max={board.compare.max} onRemove={board.compare.toggle} onClear={board.compare.clear} onCompare={() => setComparing(true)} />
      <CompareDialog open={comparing && picked.length >= 2} data={data} picked={picked} onClose={() => setComparing(false)} />
    </MotionRoot>
  );
}
