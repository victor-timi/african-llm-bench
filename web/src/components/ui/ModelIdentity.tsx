import type { ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Crown } from "@/components/ui/Crown";

interface Props {
  rank: number | null;
  label: string;
  org: string;
  /** With a toggle the name opens the row's detail; without one it is plain text. */
  open?: boolean;
  onToggle?: () => void;
  /** Badges after the maker chip: weights, thinking, rank moves. */
  children?: ReactNode;
}

/** The rank as a small figure in its own narrow column beside the name, on phones only, so wrapped names stay aligned; first place keeps its lime and crown. */
function PhoneRank({ rank }: { rank: number | null }) {
  return (
    <span className={`flex w-6 flex-none items-center gap-0.5 pt-px text-sm font-medium tabular-nums md:hidden ${rank === 1 ? "text-accent" : "text-fg-muted"}`}>
      {rank === null ? "–" : rank}{rank === 1 ? <Crown label={copy.board.first} /> : null}
    </span>
  );
}

const initial = (org: string) => (org.match(/[A-Za-z0-9]/)?.[0] ?? "").toUpperCase();

/** A model's identity in a board row: the rank as a plain figure (lime with a crown for first), name with the expand control, then the maker chip and badges in one row; on phones a compact medal and the name only, so the pinned column leaves room for the scores. */
export function ModelIdentity({ rank, label, org, open = false, onToggle, children }: Props) {
  const top = rank === 1;
  return (
    <div className="flex items-start gap-2 md:gap-4">
      <PhoneRank rank={rank} />
      <span className={`hidden min-w-10 flex-none items-center gap-1 pt-0.5 md:flex ${top ? "text-accent" : "text-fg"}`}>
        <span className="numeral text-3xl leading-none">{rank === null ? "–" : rank}</span>
        {top ? <Crown label={copy.board.first} /> : null}
      </span>
      <div className="flex w-28 flex-col gap-2 md:w-auto md:min-w-60 md:flex-1">
        {onToggle ? <button type="button" onClick={onToggle} aria-expanded={open} aria-label={fill(copy.board.expand, { model: label })}
          className="fx group/name -mx-1 flex w-full items-center justify-between gap-3 rounded-sm px-1 text-left outline-none">
          <span className="fx text-sm leading-tight font-semibold tracking-[-0.01em] md:font-bold text-fg group-hover/name:text-accent md:text-lg">{label}</span>
          <span className={`fx hidden size-8 flex-none place-items-center rounded-full md:grid ${open ? "bg-head text-on-head" : "bg-raised text-fg group-hover/name:bg-raised-2"}`}>
            <svg viewBox="0 0 16 16" className={`size-4 transition-[rotate] duration-(--dur-base) ease-out-soft ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </span>
        </button> : <span className="text-sm leading-tight font-semibold tracking-[-0.01em] md:font-bold text-fg md:text-lg">{label}</span>}
        <div className="hidden flex-wrap items-center gap-1.5 md:flex">
          <span className="inline-flex h-8 items-center gap-2 rounded-full bg-raised py-0.5 pr-3 pl-0.5 text-sm font-semibold text-fg">
            <span className="grid size-7 place-items-center rounded-full bg-head text-sm font-bold text-on-head" aria-hidden="true">{initial(org)}</span>
            {org}
          </span>
          {children}
        </div>
      </div>
    </div>
  );
}
