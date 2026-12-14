import { useRef } from "react";
import { copy, fill } from "@/copy/en";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollEdges } from "@/components/contents/useScrollEdges";
import type { PickModel } from "@/components/progress/ModelList";

interface Props { models: PickModel[]; slots: Record<string, number>; colour: (slot: number) => string; onRemove: (name: string) => void; onFocus: (name?: string) => void }

/** The models on the chart as small tokens on one fixed-height row that scrolls sideways, chevrons at both ends when it overflows; hover lights the line, the cross removes it. */
export function PickedTokens({ models, slots, colour, onRemove, onFocus }: Props) {
  const picked = models.filter((m) => m.name in slots).sort((a, b) => slots[a.name] - slots[b.name]);
  const strip = useRef<HTMLUListElement>(null);
  const edges = useScrollEdges(strip);
  return (
    <div className="flex h-10 items-center gap-2">
    {edges.overflows ? <IconButton icon="left" label={copy.contents.earlier} disabled={edges.atStart} onClick={() => edges.step(-1)} /> : null}
    <ul ref={strip} className="flex min-w-0 flex-1 gap-1.5 overflow-x-auto [scrollbar-width:none]" aria-label={copy.progress.models}>
      {picked.map((m) => (
        <li key={m.name} onPointerEnter={() => onFocus(m.name)} onPointerLeave={() => onFocus(undefined)}
          className="fx flex h-8 flex-none items-center gap-2 rounded-full bg-raised py-1 pr-1 pl-3 text-sm font-medium whitespace-nowrap text-fg hover:bg-raised-2">
          <span className="size-2.5 flex-none rounded-full" style={{ background: colour(slots[m.name]) }} aria-hidden="true" />
          {m.label}
          <button type="button" onClick={() => onRemove(m.name)} aria-label={fill(copy.progress.remove, { model: m.label })} onFocus={() => onFocus(m.name)} onBlur={() => onFocus(undefined)}
            className="fx grid size-6 place-items-center rounded-full text-fg-faint outline-none hover:bg-surface hover:text-fg focus-visible:bg-surface focus-visible:text-fg">
            <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
          </button>
        </li>
      ))}
    </ul>
    {edges.overflows ? <IconButton icon="right" label={copy.contents.later} disabled={edges.atEnd} onClick={() => edges.step(1)} /> : null}
    </div>
  );
}
