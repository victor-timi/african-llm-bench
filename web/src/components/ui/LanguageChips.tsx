interface Option { code: string; name: string }

interface Props {
  options: Option[];
  value: string;
  onPick: (code: string) => void;
  label: string;
  /** The option with no code tile, such as "All languages". */
  allCode?: string;
}

/** Language chips with a code tile, one picked at a time; they wrap, so every name shows in full. */
export function LanguageChips({ options, value, onPick, label, allCode = "all" }: Props) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o.code === value;
        const all = o.code === allCode;
        return (
          <button key={o.code} type="button" role="radio" aria-checked={on} onClick={() => onPick(o.code)}
            className={`fx flex min-h-10 items-center gap-2 rounded-full py-1 pr-3.5 pl-1 text-sm font-semibold outline-none ${on ? "bg-accent-fill text-on-accent focus-visible:bg-accent-hover" : "bg-raised text-fg hover:bg-raised-2 focus-visible:bg-raised-2"} ${all ? "pl-3.5" : ""}`}>
            {all ? null : <span className={`fx grid h-8 min-w-8 place-items-center rounded-full px-1.5 font-mono uppercase ${on ? "bg-surface/30" : "bg-surface"}`}>{o.code}</span>}
            {o.name}
          </button>
        );
      })}
    </div>
  );
}
