interface Props { label: string; org: string; colour?: string; large: boolean; onToggle: () => void; onFocus: () => void }

/** One model in the menu: a tick box in its line colour when picked, the name, and the maker on the right. */
export function ModelRow({ label, org, colour, large, onToggle, onFocus }: Props) {
  const on = colour !== undefined;
  return (
    <li>
      <button type="button" role="checkbox" aria-checked={on} onClick={onToggle} onPointerEnter={onFocus} onFocus={onFocus}
        className={`fx flex w-full items-center gap-3 rounded-xl px-3 text-left outline-none hover:bg-raised focus-visible:bg-raised ${large ? "min-h-13" : "min-h-11"}`}>
        <span className="fx grid size-5 flex-none place-items-center rounded-md" style={{ background: colour ?? "var(--color-raised-2)" }} aria-hidden="true">
          {on ? <svg viewBox="0 0 16 16" className="size-3.5 text-surface" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg> : null}
        </span>
        <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
          <span className={`text-sm font-medium ${on ? "text-fg" : "text-fg-muted"}`}>{label}</span>
          <span className="text-sm text-fg-faint">{org}</span>
        </span>
      </button>
    </li>
  );
}
