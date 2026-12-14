import { Icon, type ICONS } from "@/components/Badge";

interface Props<T extends string> { label: string; value: T; options: { key: T; label: string }[]; onChange: (key: T) => void; showLabel?: boolean; /** Icon before the group name when it is shown. */ icon?: keyof typeof ICONS }

/** A small set of exclusive choices on one track; the chosen one sits on a raised thumb, like the header switcher. showLabel names the group at the start of the track. */
export function Segmented<T extends string>({ label, value, options, onChange, showLabel = false, icon }: Props<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="flex h-10 flex-none items-center gap-1 rounded-full bg-raised p-1">
      {showLabel ? <span className="flex cursor-default items-center gap-1.5 pr-2 pl-3 text-sm font-medium text-fg-muted select-none" aria-hidden="true">{icon ? <Icon name={icon} className="size-4" /> : null}{label}<span className="ml-1.5 h-4 w-px bg-fg/15" /></span> : null}
      {options.map((o) => {
        const on = o.key === value;
        return (
          <button key={o.key} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.key)}
            className={`fx h-8 rounded-full px-3.5 text-sm font-semibold whitespace-nowrap outline-none ${on ? "bg-surface text-fg shadow-card" : "text-fg-muted hover:bg-raised-2 hover:text-fg focus-visible:bg-raised-2"}`}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
