import { useEffect, useState } from "react";
import { reducedMotion } from "@/lib/motion";

/** Steps through `count` items every `ms`; holds while paused and never moves under reduced motion. */
export function useCycle(count: number, ms: number, paused: boolean): [number, (i: number) => void] {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (paused || count < 2 || reducedMotion()) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, paused]);
  return [index, setIndex];
}
