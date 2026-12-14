import { useLayoutEffect, useState, type RefObject } from "react";

export interface PanelPosition { left: number; top: number; minWidth: number; above: boolean; maxHeight: number }

const GAP = 8;
const EDGE = 12;

/** Where a panel opens under its trigger, flipping above when there is not room below; follows scroll and resize while open. */
export function usePanelPosition(trigger: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, open: boolean) {
  const [pos, setPos] = useState<PanelPosition | null>(null);
  useLayoutEffect(() => {
    if (!open) { setPos(null); return; }
    const place = () => {
      const t = trigger.current?.getBoundingClientRect();
      if (!t) return;
      const height = panel.current?.offsetHeight ?? 0;
      const width = panel.current?.offsetWidth ?? t.width;
      const below = window.innerHeight - t.bottom - GAP - EDGE;
      const above = height > below && t.top - GAP - EDGE > below;
      const room = above ? t.top - GAP - EDGE : below;
      const left = Math.max(EDGE, Math.min(t.left, window.innerWidth - width - EDGE));
      setPos({ left, top: above ? t.top - GAP - Math.min(height, room) : t.bottom + GAP, minWidth: t.width, above, maxHeight: Math.min(room, 360) });
    };
    place();
    const frame = requestAnimationFrame(place);
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [open, trigger, panel]);
  return pos;
}
