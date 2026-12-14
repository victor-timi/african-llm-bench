export interface TaxCell {
  tokens_per_sentence: number;
  ratio: number | null;
  usd_per_1k: number;
  tokens_per_word?: number;
  chars_per_token?: number | null;
  /** Share of tokens that are a lone tone mark or accent; null when the count came without pieces. */
  lone_marks?: number | null;
  words_in_window?: number | null;
}

export interface TaxModel {
  model: string;
  label: string;
  org: string;
  open_weights: boolean;
  status: "measured" | "pending";
  method: "tokenizer" | "api" | "local";
  sentences: number;
  window?: number;
  languages: Record<string, TaxCell> | null;
  /** Tokens for the worked example sentence, per language, English included. */
  example_tokens?: Record<string, number> | null;
}

export interface TokenTax {
  languages: { code: string; name: string }[];
  baseline: string;
  /** The day the counts were exported. */
  date?: string;
  /** One FLORES+ sentence in English and every language, for the worked example. */
  example?: Record<string, string> | null;
  models: TaxModel[];
}

const files = import.meta.glob<{ default: TokenTax }>("../data/token-tax.json", { eager: true });

/** The token tax counts, or nothing before the first count is exported. */
export function loadTokenTax(): TokenTax | null {
  return files["../data/token-tax.json"]?.default ?? null;
}

export interface TaxExamples {
  sentences: Record<string, string[]>;
  models: { model: string; label: string; org: string; method: string; counts: Record<string, number[]> }[];
}

/** Every sampled sentence and each model's count for it; the examples view fetches this, and one model's pieces, on demand. */
export const examplesUrl = (base: string) => `${base}data/token-tax/examples.json`;
export const piecesUrl = (base: string, model: string) => `${base}data/token-tax/pieces/${model}.json`;
