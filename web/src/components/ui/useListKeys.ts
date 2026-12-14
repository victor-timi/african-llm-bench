import { useRef, type KeyboardEvent } from "react";

interface Args {
  labels: string[];
  active: number;
  setActive: (i: number) => void;
  choose: (i: number) => void;
  close: () => void;
}

/** Listbox keys: arrows, Home and End, type-ahead, Enter or Space to choose, Escape and Tab to close. */
export function useListKeys({ labels, active, setActive, choose, close }: Args) {
  const typed = useRef({ text: "", at: 0 });
  return (e: KeyboardEvent) => {
    const last = labels.length - 1;
    const keys: Record<string, () => void> = {
      ArrowDown: () => setActive(Math.min(active + 1, last)),
      ArrowUp: () => setActive(Math.max(active - 1, 0)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => close(),
    };
    if (e.key === "Tab") return close();
    if (keys[e.key]) { e.preventDefault(); keys[e.key](); return; }
    if (e.key.length !== 1) return;
    const now = Date.now();
    typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : "") + e.key.toLowerCase(), at: now };
    const hit = labels.findIndex((l) => l.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").startsWith(typed.current.text));
    if (hit >= 0) setActive(hit);
  };
}
