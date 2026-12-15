import type { ReactNode } from "react";

export interface Figure { label: string; value: ReactNode; lead?: boolean }

/** A row of headline figures; the lead one sits on the dark tile. */
export function Figures({ figures }: { figures: Figure[] }) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {figures.map((f) => (
        <div key={f.label} className={`flex flex-col gap-1 rounded-[16px] px-4 py-3 ${f.lead ? "bg-head text-on-head" : "bg-raised"}`}>
          <dt className={`text-sm ${f.lead ? "text-on-head/80" : "text-fg-muted"}`}>{f.label}</dt>
          <dd className={`figure text-2xl ${f.lead ? "text-accent-fill" : "text-fg"}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
