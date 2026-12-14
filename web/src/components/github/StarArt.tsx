const STAR = "M32 4l8.2 16.6 18.3 2.7-13.2 12.9 3.1 18.2L32 45.8 15.6 54.4l3.1-18.2L5.5 23.3l18.3-2.7z";

/** The star card's drawing: a tilted lime star with a small trail of stars rising behind it. */
export function StarArt() {
  return (
    <svg viewBox="0 0 120 84" className="pointer-events-none absolute top-3 left-[4.25rem] w-24" aria-hidden="true">
      <path d={STAR} transform="translate(4 44) scale(0.42) rotate(-12 32 32)" fill="var(--sub-art)" opacity="0.3" />
      <path d={STAR} transform="translate(22 22) scale(0.55) rotate(-6 32 32)" fill="var(--sub-art)" opacity="0.5" />
      <path d={STAR} transform="translate(50 4) scale(1.05) rotate(10 32 32)" fill="var(--sub-art)" />
      <path d={STAR} transform="translate(50 4) scale(1.05) rotate(10 32 32)" fill="none" stroke="var(--sub-bg)" strokeWidth="3" strokeLinejoin="round" opacity="0.35" />
      
    </svg>
  );
}
