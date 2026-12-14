const BARS = [34, 52, 44, 70, 62, 88];

/** The subscribe card's drawing: a small rising leaderboard of lime bars under an envelope. */
export function SubscribeArt() {
  return (
    <svg viewBox="0 0 200 140" className="pointer-events-none absolute top-3 right-3 w-24 sm:top-4 sm:right-4 sm:w-36" aria-hidden="true">
      {BARS.map((h, i) => (
        <rect key={i} x={20 + i * 28} y={130 - h} width="18" height={h} rx="5" fill="var(--sub-art)" opacity={0.28 + i * 0.14} />
      ))}
      <g transform="translate(118 14) rotate(8)">
        <rect width="56" height="40" rx="8" fill="var(--sub-art)" />
        <path d="M6 9l22 16 22-16" fill="none" stroke="var(--sub-bg)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <circle cx="176" cy="16" r="9" fill="var(--sub-bg)" />
      <circle cx="176" cy="16" r="6" fill="#ff8a5c" />
    </svg>
  );
}
