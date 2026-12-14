import type { ReactNode } from "react";
import { Badge } from "@/components/Badge";

interface Props { id?: string; eyebrow?: string; title: string; note?: string; children?: ReactNode }

/** A section's designed header: an eyebrow badge, the title and a one-line note, with its controls or legend on the right. */
export function SectionHead({ id, eyebrow, title, note, children }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="flex min-w-0 flex-col gap-2">
        {eyebrow ? <span className="mb-1.5"><Badge tone="neutral" icon="list">{eyebrow}</Badge></span> : null}
        <h2 id={id} className="title">{title}</h2>
        {note ? <p className="max-w-2xl text-base text-fg-muted">{note}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}
