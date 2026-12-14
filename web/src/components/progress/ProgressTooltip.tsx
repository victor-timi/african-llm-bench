import { formatDate } from "@/lib/format";

interface Entry {
  dataKey?: string | number;
  value?: number | null;
  color?: string;
  name?: string;
}

interface Props {
  active?: boolean;
  label?: string;
  payload?: Entry[];
  keys?: string[];
  /** The label is a name, not a run date. */
  plain?: boolean;
}

/** The shown models' scores at the hovered point, highest first. */
export function ProgressTooltip({ active, label, payload, keys, plain = false }: Props) {
  if (!active || !payload?.length || !label) return null;
  const rows = payload.filter((p) => typeof p.value === "number" && (!keys || keys.includes(String(p.dataKey)))).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  return (
    <div className="fade-in min-w-56 rounded-xl bg-surface px-3.5 py-3 text-sm shadow-[var(--shadow-float)]">
      <p className="mb-2 font-semibold text-fg">{plain ? label : formatDate(label)}</p>
      <ul className="flex flex-col gap-1.5">
        {rows.map((p) => (
          <li key={String(p.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-fg-muted">
              <span className="size-2.5 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              {p.name}
            </span>
            <span className="figure text-fg">{p.value?.toFixed(1)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
