import { copy, fill } from "@/copy/en";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusPanel } from "@/components/ui/StatusPanel";

const s = copy.tokenTax.example.states;

/** The sentence list's shape while the sentences load: the header, the search field and eight rows. */
export function ListSkeleton() {
  return (
    <div className="card flex flex-col gap-3 self-start p-4 lg:sticky lg:top-[calc(var(--nav-h)+var(--tabs-h)+1rem)] lg:h-[calc(100dvh-var(--nav-h)-var(--tabs-h)-2rem)] lg:overflow-hidden" aria-busy="true" aria-label={s.loading}>
      <div className="flex items-center justify-between"><Skeleton className="h-5 w-24" /><Skeleton className="h-7 w-32 rounded-full" /></div>
      <Skeleton className="h-10 rounded-full" />
      <div className="flex flex-col gap-1">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="flex gap-3 p-3">
            <Skeleton className="h-7 w-9 flex-none rounded-md" />
            <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-4" /><Skeleton className="h-4 w-2/3" /><Skeleton className="h-7 w-40 rounded-full" /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** The sentences file failed: one card across the list and the detail, with a retry. */
export function SentencesFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="card col-span-full grid min-h-[40rem] place-items-center">
      <StatusPanel tone="bad" icon="slash" title={s.sentencesFailed} body={s.sentencesFailedBody} action={s.retry} onAction={onRetry} />
    </div>
  );
}

/** The picked model's token pieces failed: shown in place of the token panels, with a retry. */
export function PiecesFailed({ model, onRetry }: { model: string; onRetry: () => void }) {
  return (
    <div className="grid min-h-[32rem] place-items-center rounded-[14px] bg-raised">
      <StatusPanel tone="bad" icon="slash" title={s.piecesFailed} body={fill(s.piecesFailedBody, { model })} action={s.retry} onAction={onRetry} />
    </div>
  );
}
