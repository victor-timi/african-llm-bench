import { useEffect, useRef, type KeyboardEvent } from "react";

/** What a select's list needs, shared by the floating panel and the phone sheet. */
export interface OptionListProps {
  id: string;
  label: string;
  options: { key: string; label: string }[];
  value: string;
  active: number;
  setActive: (i: number) => void;
  choose: (i: number) => void;
  onKey: (e: KeyboardEvent) => void;
}

interface Props extends OptionListProps {
  /** Focus the list once its container is placed. */
  ready: boolean;
  /** Taller rows for touch. */
  large?: boolean;
}

/** The listbox rows shared by the floating panel and the phone sheet: hover wash, keyboard row, a check on the chosen one. */
export function SelectOptions({ id, label, options, value, active, setActive, choose, onKey, ready, large = false }: Props) {
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => { if (ready) list.current?.focus({ preventScroll: true }); }, [ready]);
  useEffect(() => { list.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" }); }, [active]);
  return (
    <ul ref={list} id={id} role="listbox" tabIndex={-1} aria-label={label} aria-activedescendant={`${id}-${active}`} onKeyDown={onKey}
      className={`flex min-h-0 flex-col gap-0.5 overflow-y-auto overscroll-contain outline-none ${large ? "sheet-group" : "p-1.5"}`}>
      {options.map((o, i) => {
        const on = o.key === value;
        return (
          <li key={o.key} id={`${id}-${i}`} data-index={i} role="option" aria-selected={on}
            onPointerMove={() => setActive(i)} onClick={() => choose(i)}
            className={`fx flex cursor-pointer items-center gap-3 px-3 text-fg ${large ? "min-h-13 rounded-[16px] py-3 text-base" : "min-h-10 rounded-control py-2 text-sm"} ${large && on ? "bg-surface shadow-card" : i === active ? "bg-raised" : ""} ${on ? "font-semibold" : "font-medium"}`}>
            <span className="flex-1 [overflow-wrap:anywhere]">{o.label}</span>
            <svg viewBox="0 0 16 16" className={`size-4 flex-none text-accent transition-opacity duration-(--dur-fast) ${on ? "opacity-100" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3.5 8.5l3 3 6-6.5" />
            </svg>
          </li>
        );
      })}
    </ul>
  );
}
