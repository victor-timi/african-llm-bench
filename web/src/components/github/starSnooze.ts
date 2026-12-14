const KEY = "albench-star-snooze";
const SESSION_KEY = "albench-star-hidden";
const HOUR = 3_600_000;
/** How long each click through hides the card: it grows with every click, and the seventh buys a full week, after which the count starts again. */
const STEPS_H = [2, 4, 8, 12, 24, 48, 24 * 7];

interface Snooze { closes: number; until: number }

function read(): Snooze {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Snooze | null;
    return saved ?? { closes: 0, until: 0 };
  } catch {
    return { closes: 0, until: 0 };
  }
}

/** Whether the card may show on this visit: once the last snooze has run out. */
export function mayShow(now = Date.now()): boolean {
  return now >= read().until;
}

/** Whether the card was closed or clicked through earlier in this browser session (reloads included; a new session clears it). */
export function hiddenThisSession(): boolean {
  try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; }
}

/** Hides the card for the rest of this browser session. */
export function hideForSession(): void {
  try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { /* storage blocked: the card just closes */ }
}

/** Records a click through to GitHub (the site cannot tell whether a star followed) and hides the card for the next, longer step, and always for the rest of the session. */
export function snooze(now = Date.now()): void {
  const s = read();
  const step = Math.min(s.closes, STEPS_H.length - 1);
  const closes = step === STEPS_H.length - 1 ? 0 : s.closes + 1;
  localStorage.setItem(KEY, JSON.stringify({ closes, until: now + STEPS_H[step] * HOUR }));
}
