import { copy, fill } from "@/copy/en";
import type { Score } from "@/lib/data";
import { formatRange } from "@/lib/format";

/** "Margin of error ±x" for a score's tooltip; null where a score has none. */
export function rangeTip(score: Score): string | null {
  const range = formatRange(score);
  return range ? fill(copy.table.range, { value: range }) : null;
}
