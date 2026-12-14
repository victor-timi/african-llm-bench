import { useState } from "react";

/** Picked lines, each holding its slot until removed, so adding one never repaints another. Any number can be picked; slots past the palette draw in ink. */
export function useLinePicks(initial: string[]) {
  const assign = (names: string[]) => Object.fromEntries(names.map((name, i) => [name, i]));
  const [slots, setSlots] = useState<Record<string, number>>(() => assign(initial));

  const toggle = (name: string) =>
    setSlots((current) => {
      if (name in current) {
        const { [name]: _removed, ...rest } = current;
        return rest;
      }
      const taken = new Set(Object.values(current));
      let free = 0;
      while (taken.has(free)) free += 1;
      return { ...current, [name]: free };
    });

  return { slots, toggle, set: (names: string[]) => setSlots(assign(names)) };
}
