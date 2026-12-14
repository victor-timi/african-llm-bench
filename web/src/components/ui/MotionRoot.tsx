import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

/** Every island's root: motion follows the reader's reduced-motion setting. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
