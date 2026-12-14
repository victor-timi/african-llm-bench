import type { ReactNode } from "react";
import { Icon, type ICONS } from "@/components/Badge";

/** A card's heading row: an optional icon tile, the title and an optional badge at the far end. */
export function CardHeader({ icon, title, children }: { icon?: keyof typeof ICONS; title: string; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {icon ? <span className="tile grid size-9 flex-none place-items-center rounded-control"><Icon name={icon} className="size-4" /></span> : null}
      <h3 className="min-w-0 flex-1 text-lg leading-tight font-semibold text-fg">{title}</h3>
      {children}
    </div>
  );
}
