import type { MouseEvent } from "react";

export const sectionNumber = (index: number): string => String(index + 1).padStart(2, "0");

/** Scrolls smoothly to a section, instantly under reduced motion. */
export function goToSection(event: MouseEvent<HTMLAnchorElement>, id: string): void {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const margin = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - margin, behavior: reduce ? "auto" : "smooth" });
  history.replaceState(null, "", `#${id}`);
}
