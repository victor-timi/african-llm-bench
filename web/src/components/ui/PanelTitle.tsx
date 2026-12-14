import type { ReactNode } from "react";

/** A panel's heading: a small label over a display title, with an optional item at the far end. */
export function PanelTitle({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-1">
        <span className="label">{eyebrow}</span>
        <h3 className="title text-fg">{title}</h3>
      </div>
      {children}
    </div>
  );
}
