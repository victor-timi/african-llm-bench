import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { TaxChip } from "@/components/tokentax/TaxChip";
import { isLoneMark } from "@/lib/loneMark";

interface Props {
  n: number;
  text: string;
  lang: string;
  en: number | undefined;
  xx: number | undefined;
  pieces: string[] | undefined;
  on: boolean;
  onPick: () => void;
}

const t = copy.tokenTax.example;

/** One sentence in the list: its number in a mono tile, the whole English sentence, the English and language token counts, the tax as a heat chip and the lone tone marks. */
export function SentenceRow({ n, text, lang, en, xx, pieces, on, onPick }: Props) {
  const marks = pieces?.filter(isLoneMark).length;
  return (
    <button type="button" onClick={onPick} aria-pressed={on}
      className={`fx flex w-full gap-3 rounded-[12px] p-3 text-left outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--color-accent)] ${on ? "bg-accent-soft" : "hover:bg-sunken"}`}>
      <span className={`fx grid h-7 min-w-9 flex-none place-items-center rounded-md font-mono text-sm ${on ? "bg-accent-fill text-on-accent" : "bg-raised text-fg-muted"}`}>{String(n).padStart(3, "0")}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="text-sm text-fg">{text}</span>
        {en !== undefined && xx !== undefined ? (
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-raised px-2.5 text-sm tabular-nums text-fg"><span className="font-mono text-fg-muted uppercase">en</span>{en}</span>
            <span className="inline-flex h-7 items-center gap-1.5 rounded-full bg-raised px-2.5 text-sm tabular-nums text-fg"><span className="font-mono text-fg-muted uppercase">{lang}</span>{xx}</span>
            <TaxChip value={en ? xx / en : null} size="sm" />
            {marks ? <Badge tone="gold" icon="slash">{fill(t.marksShort, { n: marks })}</Badge> : null}
          </span>
        ) : null}
      </span>
    </button>
  );
}
