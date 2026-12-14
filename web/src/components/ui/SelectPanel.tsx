import { useEffect, useRef, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { SelectOptions } from "@/components/ui/SelectOptions";
import { usePanelPosition } from "@/components/ui/usePanelPosition";
import type { ListProps } from "@/components/ui/SelectSheet";

/** The open list on wider screens: a card under its trigger (above when near the bottom) with a header band. */
export function SelectPanel({ trigger, close, ...list }: ListProps & { trigger: RefObject<HTMLButtonElement | null> }) {
  const panel = useRef<HTMLDivElement>(null);
  const pos = usePanelPosition(trigger, panel, true);
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) close();
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [close, trigger]);

  return createPortal(
    <motion.div ref={panel} className="fixed z-50 flex w-max max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[18px] bg-surface shadow-[var(--shadow-float)]"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? 0, minWidth: Math.max(pos?.minWidth ?? 0, 220), maxHeight: pos?.maxHeight, transformOrigin: pos?.above ? "bottom left" : "top left", visibility: pos ? "visible" : "hidden" }}
      initial={{ opacity: 0, scale: 0.96, y: pos?.above ? 6 : -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.18, ease: [0.2, 0.7, 0.2, 1] }}>
      <p className="label bg-sunken px-4 py-2.5 shadow-[inset_0_-1px_0_var(--color-line)]">{list.label}</p>
      <SelectOptions {...list} ready={pos !== null} />
    </motion.div>,
    document.body,
  );
}
