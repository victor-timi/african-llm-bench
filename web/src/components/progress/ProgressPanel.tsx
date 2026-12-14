import { copy } from "@/copy/en";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { ProgressChart } from "@/components/progress/ProgressChart";
import { WhatChanged } from "@/components/progress/WhatChanged";
import { latestChanges } from "@/lib/changes";
import type { History, Leaderboard } from "@/lib/data";

/** The progress section: what changed since the last run, then scores across every run. */
export function ProgressPanel({ history, data }: { history: History | null; data: Leaderboard }) {
  const changes = history ? latestChanges(history) : null;
  if (!history || !changes) {
    return (
      <div className="card flex flex-col items-center gap-4 pt-12 pb-4 text-center">
        <span className="tile grid size-12 flex-none place-items-center rounded-control">
          <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2.5 12.5l4-4 2.5 2.5 4.5-5.5" />
          </svg>
        </span>
        <p className="font-semibold text-fg">{copy.progress.emptyTitle}</p>
      </div>
    );
  }
  return (
    <MotionRoot>
      <div className="flex flex-col gap-8">
        <WhatChanged changes={changes} data={data} />
        <ProgressChart history={history} data={data} />
      </div>
    </MotionRoot>
  );
}
