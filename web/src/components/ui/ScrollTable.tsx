import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "@/copy/en";
import { useScrollEdges } from "@/components/contents/useScrollEdges";
import { useStickyHead } from "@/components/ui/useStickyHead";

interface Props {
  children: ReactNode;
  /** Extra classes for the scrolling box, such as `card pt-3` or `@container`. */
  className?: string;
  onMouseLeave?: () => void;
}

/** A table that scrolls sideways the way data grids do: the header row stays in view under the pinned bars, the box takes focus and moves with the arrow keys, a shadow on the pinned column once scrolled, an inner shadow on the edge with more to see, and a slim scrollbar pinned to the bottom of the screen while the table is in view. */
export function ScrollTable({ children, className = "", onMouseLeave }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(box);
  const [width, setWidth] = useState(0);
  useStickyHead(box);

  useEffect(() => {
    const node = box.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const measure = () => setWidth(node.scrollWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, []);

  const follow = (from: HTMLDivElement | null, to: HTMLDivElement | null) => {
    if (from && to && Math.abs(to.scrollLeft - from.scrollLeft) > 1) to.scrollLeft = from.scrollLeft;
  };

  return (
    <div className="relative">
      <div ref={box} tabIndex={edges.overflows ? 0 : undefined} role={edges.overflows ? "region" : undefined} aria-label={edges.overflows ? copy.scrollTable : undefined} data-scrolled={edges.atStart ? undefined : ""} onMouseLeave={onMouseLeave} onScroll={() => follow(box.current, rail.current)}
        className={`scroll-table overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-accent-fill [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}>
        {children}
      </div>
      <span className={`scroll-edge fx pointer-events-none absolute inset-y-0 right-0 w-6 ${edges.overflows && !edges.atEnd ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
      {edges.overflows ? (
        <div ref={rail} onScroll={() => follow(rail.current, box.current)} className="scroll-rail sticky bottom-0 z-10 overflow-x-auto py-1.5" aria-hidden="true">
          <div style={{ width, height: 1 }} />
        </div>
      ) : null}
    </div>
  );
}
