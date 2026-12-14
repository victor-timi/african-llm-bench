/** True when the reader asked for less motion; charts then draw without animating. */
export const reducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
