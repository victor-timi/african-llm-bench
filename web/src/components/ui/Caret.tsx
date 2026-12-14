/** The round caret tile on every dropdown trigger: fills on hover and rotates when its menu is open. */
export function Caret({ open }: { open: boolean }) {
  return (
    <span aria-hidden="true"
      className={`grid size-6 flex-none place-items-center rounded-full transition-[background-color,color,rotate] duration-(--dur-base) ease-out-soft ${
        open ? "rotate-180 bg-accent-fill text-on-accent" : "bg-raised-2 text-fg-muted group-hover:bg-accent-fill group-hover:text-on-accent"}`}>
      <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M4 6l4 4 4-4" /></svg>
    </span>
  );
}
