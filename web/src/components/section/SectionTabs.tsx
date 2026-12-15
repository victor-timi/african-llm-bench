import { useEffect, useRef } from "react";
import { copy } from "@/copy/en";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollEdges } from "@/components/contents/useScrollEdges";

export interface SectionView { key: string; path: string; label: string; title: string; lead: string }

/** A section's views as numbered underline tabs on a full-width rule: each number in a tile, the current one lime with an accent bar and a soft wash that grow in when the page opens, one page each; on narrow screens they scroll sideways with chevrons and keep the current tab in view. */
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
    <nav aria-label={label} data-pinned-bar className="bleed sticky top-(--nav-h) z-25 border-b border-line bg-page">
      <div className="flex h-14 items-center gap-2">
      {edges.overflows ? <IconButton icon="left" label={copy.contents.earlier} disabled={edges.atStart} onClick={() => edges.step(-1)} /> : null}
      <ul ref={strip} className="flex h-full min-w-0 flex-1 items-stretch gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
        {views.map((v, i) => {
          const on = v.key === current;
          return (
            <li key={v.key} className="flex flex-none">
              <a href={`${base}${v.path}`} data-view-tab aria-current={on ? "page" : undefined}
                className={`fx group relative flex items-center gap-2.5 text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-accent-fill ${on ? "text-fg" : "text-fg-muted hover:text-fg"}`}>
                <span className={`fx grid h-7 min-w-8 place-items-center rounded-lg px-1.5 font-mono text-sm font-medium tabular-nums ${on ? "bg-accent-fill text-on-accent shadow-card" : "bg-raised text-fg-faint group-hover:bg-raised-2 group-hover:text-fg"}`} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                {v.label}
                {on ? (
                  <>
                    <span className="tab-wash-in pointer-events-none absolute inset-x-0 bottom-0 h-6 rounded-t-lg bg-linear-to-t from-accent-soft to-transparent" aria-hidden="true" />
                    <span className="tab-bar-in absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-accent" aria-hidden="true" />
                  </>
                ) : null}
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
