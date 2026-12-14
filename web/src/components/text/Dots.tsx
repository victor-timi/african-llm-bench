interface Props {
  labels: string[];
  index: number;
  onPick: (i: number) => void;
  /** Visible text per button; a plain dash when absent. */
  text?: string[];
}

/** A row of pick buttons for a cycling item; the current one carries the accent. */
export function Dots({ labels, index, onPick, text }: Props) {
  return (
    <div className={`flex flex-wrap items-center ${text ? "gap-x-5 gap-y-1" : "gap-0.5"}`}>
      {labels.map((l, i) => {
        const on = i === index;
        return (
          <button key={l} type="button" aria-label={l} aria-pressed={on} onClick={() => onPick(i)}
            className={`fx grid place-items-center rounded-sm outline-none focus-visible:text-fg focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4 ${text ? `h-10 border-b-[3px] font-mono text-sm font-semibold uppercase ${on ? "border-accent-fill text-fg" : "border-transparent text-fg-faint hover:text-fg"}` : "size-6"}`}>
            {text ? text[i] : <span className={`fx block h-[3px] rounded-full ${on ? "w-5 bg-accent-fill" : "w-2.5 bg-line-strong opacity-40 hover:opacity-100"}`} />}
          </button>
        );
      })}
    </div>
  );
}
