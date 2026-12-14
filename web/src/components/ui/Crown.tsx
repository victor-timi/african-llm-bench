/** The best-in-row mark: a small crown with its name for screen readers. */
export function Crown({ label, ink = false }: { label: string; /** Take the surrounding text colour, for crowns on heat cells. */ ink?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={`size-4 flex-none ${ink ? "" : "text-accent"}`} fill="currentColor" role="img" aria-label={label}>
      <title>{label}</title>
      <path d="M2 5.2l3.3 2.6L8 3l2.7 4.8L14 5.2l-1.2 6.3H3.2zM3.3 12.8h9.4v1.2H3.3z" />
    </svg>
  );
}
