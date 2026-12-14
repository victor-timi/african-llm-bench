import { copy } from "@/copy/en";
import { Sheet } from "@/components/ui/Sheet";
import { CompareCharts } from "@/components/leaderboard/CompareCharts";
import { CompareFigures } from "@/components/leaderboard/CompareFigures";
import type { Leaderboard, ModelResult } from "@/lib/data";

interface Props {
  open: boolean;
  data: Leaderboard;
  picked: { m: ModelResult; slot: number }[];
  onClose: () => void;
}

/** Side-by-side view of two or three models. */
export function CompareDialog({ open, data, picked, onClose }: Props) {
  return (
    <Sheet open={open} onClose={onClose} eyebrow={copy.compare.eyebrow} title={copy.compare.title} closeLabel={copy.compare.close}
      lead={<p className="text-fg-muted">{copy.compare.lead}</p>}
      icon={<span className="tile grid size-11 flex-none place-items-center rounded-control">
        <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 2.5v11M10.5 2.5v11M2.5 6h6M7.5 10h6" /></svg>
      </span>}>
      <CompareCharts data={data} picked={picked} />
      <CompareFigures picked={picked} />
    </Sheet>
  );
}
