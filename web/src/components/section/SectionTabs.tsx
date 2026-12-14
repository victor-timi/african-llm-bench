import { useEffect, useRef } from "react";
import { copy } from "@/copy/en";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollEdges } from "@/components/contents/useScrollEdges";

export interface SectionView { key: string; path: string; label: string; title: string; lead: string }

/** A section's views as numbered pill tabs, the current one in ink, one page each; on narrow screens they scroll sideways with chevrons and keep the current tab in view. */
export function SectionTabs({ views, current, base, label }: { views: readonly SectionView[]; current: string; base: string; label: string }) {
  const strip = useRef<HTMLUListElement>(null);
  const edges = useScrollEdges(strip);
  useEffect(() => {
    const box = strip.current;
    const on = box?.querySelector<HTMLElement>("[aria-current=page]");
    if (!box || !on) return;
    const b = box.getBoundingClientRect(), t = on.getBoundingClientRect();
    box.scrollLeft += t.left - b.left - b.width / 2 + t.width / 2;
  }, [edges.overflows]);
  return (
    <nav aria-label={label} className="bleed sticky top-(--nav-h) z-25 bg-page">
      <div className="flex h-(--tabs-h) items-center gap-2">
      {edges.overflows ? <IconButton icon="left" label={copy.contents.earlier} disabled={edges.atStart} onClick={() => edges.step(-1)} /> : null}
      <ul ref={strip} className="flex h-full min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none]">
        {views.map((v, i) => {
          const on = v.key === current;
          return (
            <li key={v.key} className="flex flex-none items-center">
              <a href={`${base}${v.path}`} data-view-tab aria-current={on ? "page" : undefined}
                className={`fx flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent-fill ${on ? "bg-fg text-page" : "text-fg-muted hover:bg-raised hover:text-fg"}`}>
                <span className={`font-mono font-medium ${on ? "text-accent-on-ink" : "text-fg-faint"}`} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {v.label}
              </a>
            </li>
          );
        })}
      </ul>
      {edges.overflows ? <IconButton icon="right" label={copy.contents.later} disabled={edges.atEnd} onClick={() => edges.step(1)} /> : null}
      </div>
    </nav>
  );
}
