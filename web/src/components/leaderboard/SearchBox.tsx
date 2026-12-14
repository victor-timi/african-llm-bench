import { copy } from "@/copy/en";

/** The model search field; its clear button stays in place and is disabled while the field is empty. */
export function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="fx relative flex h-10 min-w-0 flex-1 items-center rounded-full bg-raised focus-within:bg-surface focus-within:shadow-[0_0_0_2px_var(--color-accent)] 2xl:w-80 2xl:flex-none">
      <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3.5 size-4 text-fg-muted" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true">
        <path d="M7 12a5 5 0 100-10 5 5 0 000 10zM14 14l-3.5-3.5" />
      </svg>
      <input type="text" inputMode="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={copy.board.search} aria-label={copy.board.searchLabel}
        onKeyDown={(e) => { if (e.key === "Escape" && value) onChange(""); }}
        className="h-full w-full min-w-0 appearance-none rounded-full bg-transparent pr-11 pl-10 text-sm text-fg outline-none placeholder:text-fg-faint" />
      <button type="button" onClick={() => onChange("")} disabled={!value} aria-label={copy.board.clearSearch}
        className="fx absolute right-1.5 grid size-7 place-items-center rounded-full bg-raised-2 text-fg-muted hover:bg-accent-fill hover:text-on-accent disabled:cursor-default disabled:opacity-35">
        <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
      </button>
    </div>
  );
}
