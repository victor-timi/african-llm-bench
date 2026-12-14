import { useEffect } from "react";

/** Stops the page scrolling behind an open sheet, keeping the scrollbar's room so nothing shifts. */
export function useScrollLock(active: boolean): void {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    const before = { overflow: root.style.overflow, padding: root.style.paddingRight };
    root.style.overflow = "hidden";
    root.style.paddingRight = `${gap}px`;
    return () => { root.style.overflow = before.overflow; root.style.paddingRight = before.padding; };
  }, [active]);
}
