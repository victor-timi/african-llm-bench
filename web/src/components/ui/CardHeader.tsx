import type { ReactNode } from "react";
import { Icon, type ICONS } from "@/components/Badge";

/** A card's heading row: an optional icon tile, an optional total before the title, the title and an optional control at the far end. */
export function CardHeader({ icon, title, count, children }: { icon?: keyof typeof ICONS; title: string; count?: number; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      {icon ? <span className="tile grid size-9 flex-none place-items-center rounded-control"><Icon name={icon} className="size-4" /></span> : null}
      <h3 className="flex min-w-0 flex-1 items-baseline gap-2 text-lg leading-tight font-semibold text-fg">
        {count ? <span className="figure text-accent">{count}</span> : null}
        <span className="min-w-0">{title}</span>
      </h3>
      {children}
    </div>
  );
}
