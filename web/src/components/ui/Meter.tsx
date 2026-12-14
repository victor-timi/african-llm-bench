import { useRef } from "react";
import { motion, useInView } from "motion/react";

interface Props {
  value: number;
  colour?: string;
  className?: string;
}

/** A thin bar for a 0 to 100 score that grows in once it is on screen and eases to new values. */
export function Meter({ value, colour = "var(--color-accent-fill)", className = "w-28" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true });
  const pct = Math.max(0, Math.min(value, 100));
  return (
    <span ref={ref} className={`block h-1.5 overflow-hidden rounded-full bg-raised-2 ${className}`} aria-hidden="true">
      <motion.span className="block h-full origin-left rounded-full" style={{ background: colour }}
        initial={{ scaleX: 0 }} animate={{ scaleX: seen ? pct / 100 : 0 }} transition={{ duration: 0.7, ease: [0.2, 0.7, 0.2, 1] }} />
    </span>
  );
}
