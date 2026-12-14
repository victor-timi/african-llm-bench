import { useCallback, useEffect, useState, type RefObject } from "react";

/** Whether a sideways scroller overflows, and whether it can move further left or right. */
export function useScrollEdges(ref: RefObject<HTMLElement | null>) {
  const [edges, setEdges] = useState({ overflows: false, atStart: true, atEnd: true });

  const measure = useCallback(() => {
    const node = ref.current;
    if (!node) return;
    const max = node.scrollWidth - node.clientWidth;
    const next = { overflows: max > 1, atStart: node.scrollLeft <= 1, atEnd: node.scrollLeft >= max - 1 };
    setEdges((current) =>
      current.overflows === next.overflows && current.atStart === next.atStart && current.atEnd === next.atEnd ? current : next,
    );
  }, [ref]);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    measure();
    node.addEventListener("scroll", measure, { passive: true });
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(node);
    return () => {
      node.removeEventListener("scroll", measure);
      observer?.disconnect();
    };
  }, [ref, measure]);

  const step = useCallback(
    (direction: 1 | -1) => {
      const node = ref.current;
      if (node) node.scrollBy({ left: direction * node.clientWidth * 0.8, behavior: "smooth" });
    },
    [ref],
  );

  return { ...edges, step };
}
