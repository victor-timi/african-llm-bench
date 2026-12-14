import { copy } from "@/copy/en";
import type { Score } from "@/lib/data";
import { formatScore } from "@/lib/format";
import { rangeTip } from "@/lib/rangeTip";

/** A score with its margin of error in a hover tip; a missing score says it was not tested. */
export function ScoreText({ score, className = "" }: { score: Score; className?: string }) {
  const tip = score ? rangeTip(score) ?? undefined : copy.board.notTested;
  return <span tabIndex={tip ? 0 : undefined} data-tip={tip} className={`rounded outline-none ${className}`}>{formatScore(score)}</span>;
}
