interface Item { key: string; label: string; colour: string }

interface Props {
  items: Item[];
  /** When given, each entry is a button that shows or hides its series. */
  hidden?: Set<string>;
  onToggle?: (key: string) => void;
  toggleLabel?: (label: string) => string;
}

/** Names beside their colour, so identity never rests on colour alone. */
export function ModelLegend({ items, hidden, onToggle, toggleLabel }: Props) {
  return (
    <ul className={`flex flex-wrap text-sm text-fg-muted ${onToggle ? "gap-2" : "gap-x-5 gap-y-2"}`}>
      {items.map((i) => {
        const dot = <span className="fx size-2.5 rounded-full" style={{ background: hidden?.has(i.key) ? "var(--color-raised-2)" : i.colour }} aria-hidden="true" />;
        return (
          <li key={i.key}>
            {onToggle ? (
              <button type="button" aria-pressed={!hidden?.has(i.key)} aria-label={toggleLabel?.(i.label)} onClick={() => onToggle(i.key)}
                className="fx inline-flex h-9 items-center gap-2 rounded-full bg-raised px-3.5 font-medium hover:bg-raised-2 hover:text-fg aria-pressed:text-fg">
                {dot}{i.label}
              </button>
            ) : <span className="inline-flex items-center gap-2 whitespace-nowrap text-fg">{dot}{i.label}</span>}
          </li>
        );
      })}
    </ul>
  );
}
