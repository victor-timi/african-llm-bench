import { useEffect, type RefObject } from "react";

const typingElsewhere = (field: HTMLElement) => {
  const a = document.activeElement;
  return a !== field && a instanceof HTMLElement && (a.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName));
};

/** Focuses the field when a mouse moves over the box, and lets go once the box scrolls off screen while the field is still empty. */
export function useHoverFocus(box: RefObject<HTMLElement | null>, field: RefObject<HTMLInputElement | null>, enabled = true) {
  useEffect(() => {
    const el = box.current;
    const input = field.current;
    if (!enabled || !el || !input) return;
    const enter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || input.disabled || typingElsewhere(input)) return;
      input.focus({ preventScroll: true });
    };
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && document.activeElement === input && !input.value) input.blur();
    });
    el.addEventListener("pointerenter", enter);
    seen.observe(el);
    return () => { el.removeEventListener("pointerenter", enter); seen.disconnect(); };
  }, [box, field, enabled]);
}
