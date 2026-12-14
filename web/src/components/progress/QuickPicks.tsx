import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { sameNames, type QuickPick } from "@/lib/quickPicks";

interface Props { picks: QuickPick[]; slots: Record<string, number>; onSet: (names: string[]) => void }

/** The menu's header band: title and count, then the quick picks filling one row; the one matching the selection is gold. */
export function QuickPicks({ picks, slots, onSet }: Props) {
  return (
    <div className="flex flex-none flex-col gap-3 bg-sunken px-4 pt-3.5 pb-3 shadow-[inset_0_-1px_0_var(--color-line)]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-base font-semibold whitespace-nowrap text-fg">{copy.progress.models}</span>
        <Badge tone="accent" icon="list">{fill(copy.progress.pickedCount, { n: Object.keys(slots).length })}</Badge>
      </div>
      <div role="group" aria-label={copy.progress.presets.label} className="flex gap-1.5">
        {picks.map((p) => {
          const on = sameNames(p.names, slots);
          return (
            <button key={p.key} type="button" aria-pressed={on} onClick={() => onSet(p.names)}
              className={`fx flex h-9 flex-auto items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold whitespace-nowrap outline-none ${on ? "bg-accent-fill text-on-accent" : "bg-surface text-fg shadow-card hover:bg-raised focus-visible:bg-raised"}`}>
              <svg viewBox="0 0 16 16" className="size-3.5 flex-none" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p.icon} /></svg>
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
