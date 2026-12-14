const PATHS = {
  table: "M3 4h10M3 8h10M3 12h10",
  chart: "M3 13V8M8 13V3M13 13V6",
  link: "M7 9l2-2M6 5.5l1.2-1.2a2.6 2.6 0 013.7 3.7L9.7 9.2M10 10.5l-1.2 1.2a2.6 2.6 0 01-3.7-3.7L6.3 6.8",
  image: "M3 3.5h10v9H3zM3 10.5l3-3 3 3 1.5-1.5 2.5 2.5M10 6.2v.01",
  check: "M3.5 8.5l3 3 6-6.5",
  left: "M10 3.5L5.5 8l4.5 4.5",
  right: "M6 3.5L10.5 8 6 12.5",
  download: "M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10",
  close: "M4 4l8 8M12 4l-8 8",
} as const;

interface Props {
  label: string;
  icon: keyof typeof PATHS;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
}

export function IconButton({ label, icon, onClick, disabled = false, pressed }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className="fx grid size-9 flex-none place-items-center rounded-full bg-raised text-fg-muted hover:bg-raised-2 hover:text-fg aria-pressed:bg-accent-soft aria-pressed:text-accent disabled:cursor-default disabled:opacity-40 disabled:hover:bg-raised disabled:hover:text-fg-muted"
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={PATHS[icon]} />
      </svg>
    </button>
  );
}
