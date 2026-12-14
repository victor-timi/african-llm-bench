const PATHS = {
  best: "M8 2.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8L8 11.1l-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z",
  value: "M8 2.5v11M5 13.5h6M3 4.5h10M3 4.5L1.5 8.5a1.6 1.6 0 003 0zM13 4.5l-1.5 4a1.6 1.6 0 003 0z",
  open: "M5 7V5a3 3 0 015.6-1.5M4 7h8v6H4z",
  reasoning: "M4 3.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM4 6.5v3M4 9.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM5.5 5h3a2 2 0 012 2v0M12 6.5a1.5 1.5 0 100 3 1.5 1.5 0 000-3z",
  understanding: "M2.5 4.5h4.5a1 1 0 011 1v7a1.5 1.5 0 00-1.5-1.5H2.5zM13.5 4.5H9a1 1 0 00-1 1v7a1.5 1.5 0 011.5-1.5h4z",
} as const;

export type PickKind = keyof typeof PATHS;

/** The round icon tile for a pick (best, value, open, reasoning, understanding); gold when it is the active one. */
export function PickIcon({ kind, on = false }: { kind: PickKind; on?: boolean }) {
  return (
    <span className={`fx grid size-9 flex-none place-items-center rounded-full ${on ? "bg-accent-fill text-on-accent" : "bg-surface text-accent"}`}>
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[kind]} /></svg>
    </span>
  );
}
