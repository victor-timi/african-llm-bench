import type { ReactNode } from "react";

export const ICONS = {
  open: "M5 7V5a3 3 0 015.6-1.5M4 7h8v6H4z",
  lock: "M5 7V5a3 3 0 016 0v2M4 7h8v6H4z",
  think: "M8 2.5a4 4 0 00-2.5 7.1V11h5V9.6A4 4 0 008 2.5zM6 13.5h4",
  calendar: "M3 4.5h10v9H3zM3 7.5h10M5.5 2.5v3M10.5 2.5v3",
  clock: "M8 4.5V8l2.2 1.4M8 13.5a5.5 5.5 0 100-11 5.5 5.5 0 000 11z",
  flask: "M6.5 2.5h3M7 2.5v3.8L3.8 12a1 1 0 00.9 1.5h6.6a1 1 0 00.9-1.5L9 6.3V2.5",
  up: "M8 13V3.5M4 7.5l4-4 4 4",
  down: "M8 3v9.5M4 8.5l4 4 4-4",
  plus: "M8 3.5v9M3.5 8h9",
  updown: "M5 13V3M2.5 5.5L5 3l2.5 2.5M11 3v10M8.5 10.5L11 13l2.5-2.5",
  talk: "M3 3.5h10v7H7.5L4.5 13v-2.5H3z",
  pen: "M3 13l.8-3.2 6.7-6.7 2.4 2.4-6.7 6.7zM9.3 4.3l2.4 2.4",
  tag: "M2.5 3.5v4l6 6 5-5-6-6h-4a1 1 0 00-1 1zM5.5 6.2v.01",
  list: "M3 4h10M3 8h10M3 12h6",
  search: "M7 12a5 5 0 100-10 5 5 0 000 10zM14 14l-3.5-3.5",
  reset: "M3.5 8a4.5 4.5 0 104.5-4.5H5.5M7.5 1.5l-2 2 2 2",
  steady: "M2.5 8h11M10.5 5l3 3-3 3",
  arrow: "M3 8h10M9 4l4 4-4 4",
  check: "M3.5 8.5l3 3 6-7",
  tie: "M3 6h10M3 10h10",
  slash: "M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM4.2 11.8l7.6-7.6",
  ruler: "M2.5 10.5l8-8 3 3-8 8zM5 8l1.5 1.5M7 6l1.5 1.5M9 4l1.5 1.5",
  coin: "M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM9.8 6.2H7.4a1.1 1.1 0 000 2.2h1.2a1.1 1.1 0 010 2.2H6.2M8 5v1.2M8 10.6v1.2",
} as const;

const TONES = {
  ok: "bg-ok-soft text-ok",
  gold: "bg-gold-soft text-gold",
  accent: "bg-accent-soft text-accent",
  bad: "bg-bad-soft text-bad",
  neutral: "bg-raised text-fg-muted",
} as const;

interface Props {
  tone: keyof typeof TONES;
  icon: keyof typeof ICONS;
  children: ReactNode;
  /** Long text, such as a credit line, wraps onto more lines instead of running past a narrow screen. */
  wrap?: boolean;
}

/** A badge glyph on its own, for icon tiles beside a figure. */
export function Icon({ name, className = "size-3.5" }: { name: keyof typeof ICONS; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

/** Statuses and short notes, always an icon with a word, never colour alone. */
export function Badge({ tone, icon, children, wrap = false }: Props) {
  return (
    <span className={`fx inline-flex items-center gap-1.5 rounded-full px-2.5 text-sm font-medium ${wrap ? "min-h-7 max-w-full py-1 leading-tight" : "h-7 whitespace-nowrap"} ${TONES[tone]}`}>
      <Icon name={icon} className="size-3.5 flex-none" />
      {children}
    </span>
  );
}
