import type { Score } from "@/lib/data";

export const formatScore = (s: Score): string => (s ? s.score.toFixed(1) : "–");
export const formatRange = (s: Score): string | null => (s && s.se !== null ? (1.96 * s.se).toFixed(1) : null);

export function formatUsd(value: number): string {
  if (value === 0) return "$0";
  if (value < 0.01) return `$${Number(value.toPrecision(2))}`;
  if (value < 1) return `$${value.toFixed(2)}`;
  return `$${value.toFixed(value < 10 ? 2 : 0)}`;
}

/** Small dollar amounts at one fixed precision, so a column of them lines up ("$0.0017", "$0.0100"). */
export const formatUsdFine = (value: number): string => `$${value.toFixed(4)}`;

export const formatPct = (value: number | null, digits = 0): string =>
  value === null ? "–" : `${(value * 100).toFixed(digits)}%`;

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** A date in its short form, such as 12 Dec 2026, for tight rows on phones. */
export function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
