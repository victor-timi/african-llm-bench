import { useEffect, useRef, useState, type ReactNode } from "react";
import { copy } from "@/copy/en";
import { useScrollEdges } from "@/components/contents/useScrollEdges";

interface Props {
  /** The header row(s), drawn once in the pinned header and once, hidden, in the body table to size its columns. */
  head: ReactNode;
  /** Everything after the header: the `tbody`. */
  children: ReactNode;
  tableClassName: string;
  headClassName?: string;
  colgroup?: ReactNode;
  /** Extra classes for the outer frame, such as `card pt-3`. */
  className?: string;
  /** What shows behind the pinned header, so rows never show through its gaps. */
  backdrop?: "page" | "surface";
  onMouseLeave?: () => void;
}

/** The pinned bars' lowest edge once stuck: each bar's sticky top plus its height. */
function pinnedBottom() {
  return [...document.querySelectorAll<HTMLElement>("[data-pinned-bar]")].reduce((low, bar) => Math.max(low, (parseFloat(getComputedStyle(bar).top) || 0) + bar.offsetHeight), 0);
}

/** A sideways-scrolling table built the way data grids are: the header is its own natively sticky strip under the pinned bars, kept in step with the body's columns and sideways scroll; the body takes focus and moves with the arrow keys; the pinned column and the edge with more to see carry shadows; a slim scrollbar rail stays at the bottom of the screen. */
export function ScrollTable({ head, children, tableClassName, headClassName = "", colgroup, className = "", backdrop = "page", onMouseLeave }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const bodyTable = useRef<HTMLTableElement>(null);
  const headBox = useRef<HTMLDivElement>(null);
  const headTable = useRef<HTMLTableElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(box);
  const [size, setSize] = useState({ width: 0, head: 0, top: 0 });
  /** Once the last row has scrolled up under the pinned header, the header goes too, so it never floats past the table. */
  const [past, setPast] = useState(false);
  useEffect(() => {
    const check = () => { const b = bodyTable.current?.getBoundingClientRect(); setPast(!!b && b.bottom < pinnedBottom() + (headTable.current?.offsetHeight ?? 0) + 8); };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => { window.removeEventListener("scroll", check); window.removeEventListener("resize", check); };
  }, []);

  useEffect(() => {
    const body = bodyTable.current, header = headTable.current;
    if (!body || !header || typeof ResizeObserver === "undefined") return;
    const sync = () => {
      const source = [...body.querySelectorAll<HTMLElement>("thead th")];
      header.querySelectorAll<HTMLElement>("thead th").forEach((th, i) => {
        const w = source[i]?.getBoundingClientRect().width;
        if (w) th.style.width = th.style.minWidth = th.style.maxWidth = `${w}px`;
      });
      setSize({ width: body.offsetWidth, head: header.offsetHeight, top: pinnedBottom() });
    };
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(body);
    document.querySelectorAll("[data-pinned-bar]").forEach((bar) => observer.observe(bar));
    return () => observer.disconnect();
  }, []);

  const follow = (from: HTMLElement | null, ...to: (HTMLElement | null)[]) => {
    if (!from) return;
    for (const t of to) if (t && Math.abs(t.scrollLeft - from.scrollLeft) > 1) t.scrollLeft = from.scrollLeft;
  };

  return (
    <div className={`scroll-table relative ${className}`} data-scrolled={edges.atStart ? undefined : ""} onMouseLeave={onMouseLeave}>
      <div ref={headBox} className={`sticky z-20 overflow-hidden transition-opacity duration-(--dur-base) ease-out-soft ${past ? "pointer-events-none opacity-0" : ""} ${backdrop === "page" ? "bg-page" : "bg-surface"}`} style={{ top: size.top, marginBottom: -size.head }}>
        <table ref={headTable} className={`${tableClassName} table-fixed`} style={size.width ? { width: size.width, minWidth: size.width } : undefined}>
          {colgroup}
          <thead className={headClassName}>{head}</thead>
        </table>
      </div>
      <div ref={box} tabIndex={edges.overflows ? 0 : undefined} role={edges.overflows ? "region" : undefined} aria-label={edges.overflows ? copy.scrollTable : undefined}
        onScroll={() => follow(box.current, headBox.current, rail.current)}
        className="overflow-x-auto outline-none focus-visible:ring-2 focus-visible:ring-accent-fill [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <table ref={bodyTable} className={tableClassName}>
          {colgroup}
          <thead className={`${headClassName} invisible`} aria-hidden="true">{head}</thead>
          {children}
        </table>
      </div>
      <span className={`scroll-edge fx pointer-events-none absolute inset-y-0 right-0 w-6 ${edges.overflows && !edges.atEnd ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
      {edges.overflows ? (
        <div ref={rail} onScroll={() => follow(rail.current, box.current, headBox.current)} className="scroll-rail sticky bottom-0 z-10 overflow-x-auto py-1.5" aria-hidden="true">
          <div style={{ width: size.width, height: 1 }} />
        </div>
      ) : null}
    </div>
  );
}
