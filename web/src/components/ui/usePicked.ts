import { useState } from "react";
import { SERIES_SLOTS } from "@/lib/data";

/** Picked items, each holding its colour slot until removed, so adding one never repaints another. */
export function usePicked(initial: string[], max: number = SERIES_SLOTS) {
  const [slots, setSlots] = useState<Record<string, number>>(() =>
    Object.fromEntries(initial.slice(0, max).map((name, i) => [name, i])));

  const toggle = (name: string) =>
    setSlots((current) => {
      if (name in current) {
        const { [name]: _removed, ...rest } = current;
        return rest;
      }
      const taken = new Set(Object.values(current));
      const free = Array.from({ length: max }, (_, i) => i).find((i) => !taken.has(i));
      return free === undefined ? current : { ...current, [name]: free };
    });

  const clear = () => setSlots({});
  const full = Object.keys(slots).length >= max;
  return { slots, toggle, clear, full, max };
}
