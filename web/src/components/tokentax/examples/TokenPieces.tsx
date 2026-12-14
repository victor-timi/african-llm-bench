import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { isLoneMark } from "@/lib/loneMark";

const WIDTHS = ["w-8", "w-14", "w-10", "w-16", "w-6", "w-12", "w-10", "w-14", "w-8", "w-12", "w-16", "w-10", "w-6", "w-14", "w-10", "w-12"];

/** A sentence split into the tokens a model sees, each as a chip. A token that is only a tone mark or accent sits on a dotted circle in its own colour, and the header counts them. */
export function TokenPieces({ code, name, text, pieces, picked }: { code: string; name: string; text: string; pieces: string[] | null; picked?: boolean }) {
  const t = copy.tokenTax.example;
  const marks = pieces?.filter(isLoneMark).length ?? 0;
  return (
    <div className={`flex min-w-0 flex-col gap-3 rounded-[14px] p-4 transition-colors duration-(--dur-slow) ease-out-soft ${picked ? "bg-accent-soft" : "bg-raised"}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-fg">
          <span className="grid h-7 min-w-7 flex-none place-items-center rounded-full bg-surface px-1.5 font-mono uppercase">{code}</span>{name}
        </span>
        <span className="flex flex-none items-center gap-2">
          {pieces ? <span className="hidden sm:block"><Badge tone={marks ? "gold" : "neutral"} icon="slash">{fill(t.marks, { n: marks, total: pieces.length })}</Badge></span> : null}
          {pieces ? <span className="figure min-w-10 text-right text-2xl text-fg">{pieces.length}</span> : <Skeleton className="h-7 w-10" />}
        </span>
      </div>
      {pieces ? <span className="sm:hidden"><Badge tone={marks ? "gold" : "neutral"} icon="slash">{fill(t.marks, { n: marks, total: pieces.length })}</Badge></span> : null}
      {text ? <p lang={code} className="text-fg">{text}</p> : <span className="flex flex-col gap-2"><Skeleton className="h-4" /><Skeleton className="h-4 w-3/4" /></span>}
      <ul lang={code} className="flex min-h-20 flex-wrap content-start gap-1 border-t border-line pt-3" aria-label={fill(t.piecesOf, { lang: name })}>
        {pieces === null ? WIDTHS.map((w, i) => <li key={i}><Skeleton className={`h-8 rounded-md ${w}`} /></li>) : null}
        {(pieces ?? []).map((p, i) => (
          <li key={i} className={`grid h-8 min-w-6 place-items-center rounded-md px-1.5 font-mono text-sm whitespace-pre ${isLoneMark(p) ? "bg-gold-soft font-bold text-gold shadow-[inset_0_0_0_1.5px_var(--color-gold)]" : `text-fg ${i % 2 ? "bg-surface" : "bg-raised-2"}`}`}>
            {isLoneMark(p) ? `◌${p.trim()}` : p.replace(/ /g, "·")}
          </li>
        ))}
      </ul>
    </div>
  );
}
