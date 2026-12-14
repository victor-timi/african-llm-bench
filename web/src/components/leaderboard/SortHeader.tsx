import { copy, fill } from "@/copy/en";
interface Props<K extends string> {
  label: string;
  /** A short code shown in a chip before the name, e.g. the language code. */
  code?: string;
  /** The headline column: a lime cap over the score column. */
  lead?: boolean;
  k: K;
  sort: { key: K; flip: boolean };
  onSort: (k: K) => void;
}

/** A column header that sorts; a second click reverses. The arrow shows the active column and direction. */
export function SortHeader<K extends string>({ label, code, lead, k, sort, onSort }: Props<K>) {
  const active = sort.key === k;
  const dir = active && sort.flip ? "M8 12.5v-9M4.5 7L8 3.5 11.5 7" : "M8 3.5v9M4.5 9L8 12.5 11.5 9";
  return (
    <th className={`p-0! font-semibold ${lead ? "bg-accent-fill! text-on-accent" : ""}`} aria-sort={active ? (sort.flip ? "ascending" : "descending") : undefined}>
      <button type="button" onClick={() => onSort(k)} aria-label={fill(copy.table.sortBy, { column: label })}
        className={`fx group/sort flex h-full min-h-11 w-full items-center justify-between gap-3 px-3 py-2.5 text-left whitespace-nowrap outline-none focus-visible:-outline-offset-2 ${lead ? "hover:bg-accent-hover" : active ? "text-accent-fill" : "opacity-85 hover:bg-on-head/8 hover:opacity-100"}`}>
        <span className="flex items-center gap-2">
          {code ? <span className="grid h-6 min-w-8 place-items-center rounded-full bg-on-head/15 px-1.5 text-sm font-bold uppercase">{code}</span> : null}
          {label}
        </span>
        <span className={`fx grid size-6 flex-none place-items-center rounded-full ${active ? (lead ? "bg-ink text-accent-fill" : "bg-accent-fill text-on-accent") : `opacity-0 group-hover/sort:opacity-100 ${lead ? "bg-ink/15 text-ink" : "bg-on-head/20 text-on-head"}`}`} aria-hidden="true">
          <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d={active ? dir : "M5.5 6L8 3.5 10.5 6M5.5 10L8 12.5 10.5 10"} /></svg>
        </span>
      </button>
    </th>
  );
}
