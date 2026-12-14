import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { LoadState } from "@/components/tokentax/examples/useExamples";

const t = copy.tokenTax;

interface Props { state: LoadState; marks: number; total: number; sentences: number; model: string; lang: string }

/** The share of a language's tokens that are a lone tone mark, for the picked model over the whole sample; a skeleton while its pieces load, a badge if they failed. */
export function MarksInsight({ state, marks, total, sentences, model, lang }: Props) {
  const pct = total ? ((marks / total) * 100).toFixed(1) : "0.0";
  const side = "min-w-0 basis-full sm:basis-0 sm:flex-1";
  return (
    <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
      <span className="flex items-center gap-3">
        <span className="grid size-9 flex-none place-items-center rounded-full bg-gold-soft font-mono text-lg font-bold text-gold" aria-hidden="true">◌́</span>
        <span className="flex flex-col">
          <span className="label">{t.insightEyebrow}</span>
          {state === "ready" ? <span className="figure text-3xl text-fg">{pct}%</span>
            : state === "error" ? <span className="figure text-3xl text-fg-muted">–</span> : <Skeleton className="mt-1 h-8 w-20" />}
        </span>
      </span>
      {state === "ready" ? (
        <p className={`${side} text-sm text-fg-muted`}>{fill(t.example.sampleMarks, { count: sentences, model, lang, n: marks.toLocaleString("en-GB"), total: total.toLocaleString("en-GB") })}</p>
      ) : state === "error" ? (
        <span className={side}><Badge tone="bad" icon="slash">{t.example.states.piecesFailed}</Badge></span>
      ) : (
        <span className={`${side} flex flex-col gap-2`}><Skeleton className="h-4" /><Skeleton className="h-4 w-1/2" /></span>
      )}
    </div>
  );
}
