import { useEffect, type RefObject } from "react";

/** Keeps a table's header row in view under the pinned bars while the table scrolls past, by sliding the header down inside the table (a sideways-scrolling box cannot pin it with CSS). */
export function useStickyHead(box: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = box.current;
    const head = node?.querySelector("thead");
    if (!node || !head) return;
    let frame = 0;
    const place = () => {
      frame = 0;
      const bars = [...document.querySelectorAll<HTMLElement>("[data-pinned-bar]")];
      const top = bars.reduce((low, bar) => Math.max(low, bar.getBoundingClientRect().bottom), 0);
      const table = head.closest("table");
      if (!table) return;
      const rect = table.getBoundingClientRect();
      const room = rect.height - head.offsetHeight * 2;
      const shift = Math.min(Math.max(top - rect.top - head.offsetTop, 0), Math.max(room, 0));
      head.style.transform = shift ? `translateY(${shift}px)` : "";
      head.toggleAttribute("data-stuck", shift > 0);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(place); };
    place();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      cancelAnimationFrame(frame);
      head.style.transform = "";
    };
  }, [box]);
}
