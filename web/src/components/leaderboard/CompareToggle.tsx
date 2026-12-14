import { copy, fill } from "@/copy/en";
import { slotColour } from "@/lib/data";

interface Props {
  label: string;
  slot: number | undefined;
  full: boolean;
  onToggle: () => void;
}

/** Adds or removes a model from compare; once three are picked the rest stay visible and disabled. */
export function CompareToggle({ label, slot, full, onToggle }: Props) {
  const on = slot !== undefined;
  return (
    <button type="button" aria-pressed={on} aria-label={fill(copy.board.pick, { model: label })} title={fill(copy.board.pick, { model: label })}
      disabled={!on && full} onClick={onToggle}
      className="fx grid size-9 place-items-center rounded-full bg-raised text-fg-muted hover:bg-raised-2 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 aria-pressed:text-on-accent"
      style={on ? { background: slotColour(slot) } : undefined}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={on ? "M3.5 8.5l3 3 6-6.5" : "M8 3.5v9M3.5 8h9"} />
      </svg>
    </button>
  );
}
