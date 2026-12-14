import type { TokenTax } from "@/lib/tokenTax";

const FIELDS = ["tokens_per_sentence", "ratio", "tokens_per_word", "chars_per_token", "lone_marks", "words_in_window", "usd_per_1k"] as const;
const cell = (v: unknown) => (v === null || v === undefined ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));

/** The token tax as one CSV row per model and language, English included; models not counted yet keep their row with empty figures. */
export function taxCsv(data: TokenTax): string {
  const codes = [data.baseline, ...data.languages.map((l) => l.code)];
  const head = ["model", "label", "org", "open_weights", "status", "method", "sentences", "language", ...FIELDS];
  const rows = data.models.flatMap((m) => codes.map((c) => {
    const x = m.languages?.[c];
    return [m.model, m.label, m.org, m.open_weights, m.status, m.method, m.sentences, c, ...FIELDS.map((f) => x?.[f])].map(cell).join(",");
  }));
  return [head.join(","), ...rows].join("\n") + "\n";
}
