import { copy, fill } from "@/copy/en";
import type { TaxCell } from "@/lib/tokenTax";

export type MeasureKey = "ratio" | "perWord" | "charsPerToken" | "loneMarks" | "window";

interface Measure {
  key: MeasureKey;
  label: string;
  value: (c: TaxCell | undefined) => number | null;
  format: (v: number) => string;
  /** Seven heat steps from the six cut points; `lowIsGood` says which end is light. */
  steps: number[];
  lowIsGood: boolean;
  legend: [string, string];
}

const m = copy.tokenTax.measures;
const num = (v: number | null | undefined) => (v === undefined || v === null ? null : v);
const words = (v: number) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)));

/** The token tax measures the board, the grid and the detail can show; each knows its format and its heat scale. */
export const MEASURES: Record<MeasureKey, Measure> = {
  ratio: { key: "ratio", label: m.ratio, value: (c) => num(c?.ratio), format: (v) => fill(copy.tokenTax.ratio, { value: v.toFixed(2) }), steps: [1.6, 1.8, 2, 2.2, 2.4, 2.6], lowIsGood: true, legend: ["1.5x", "2.6x+"] },
  perWord: { key: "perWord", label: m.perWord, value: (c) => num(c?.tokens_per_word), format: (v) => v.toFixed(2), steps: [1.5, 1.8, 2.1, 2.4, 2.7, 3], lowIsGood: true, legend: ["1.2", "3.0+"] },
  charsPerToken: { key: "charsPerToken", label: m.charsPerToken, value: (c) => num(c?.chars_per_token), format: (v) => v.toFixed(2), steps: [4, 3.2, 2.8, 2.4, 2.1, 1.8], lowIsGood: false, legend: ["5.0", "1.6"] },
  loneMarks: { key: "loneMarks", label: m.loneMarks, value: (c) => num(c?.lone_marks), format: (v) => `${(v * 100).toFixed(1)}%`, steps: [0.005, 0.01, 0.02, 0.04, 0.06, 0.08], lowIsGood: true, legend: ["0%", "8%+"] },
  window: { key: "window", label: m.window, value: (c) => num(c?.words_in_window), format: words, steps: [95000, 80000, 70000, 60000, 52000, 46000], lowIsGood: false, legend: ["105k", "42k"] },
};

export const MEASURE_KEYS = Object.keys(MEASURES) as MeasureKey[];

/** The heat step (1 to 7) for a value, light for close to English and dark for a heavy tax. */
export function heatStep(key: MeasureKey, v: number): number {
  const ms = MEASURES[key];
  return ms.steps.filter((s) => (ms.lowIsGood ? v >= s : v <= s)).length + 1;
}

/** Order two values so the fairest comes first, whichever end of the measure is good. */
export const fairer = (key: MeasureKey) => (a: number, b: number) => (MEASURES[key].lowIsGood ? a - b : b - a);
