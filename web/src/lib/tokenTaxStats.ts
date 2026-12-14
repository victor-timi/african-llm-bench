import { MEASURES, fairer, heatStep, type MeasureKey } from "@/lib/taxMeasures";
import type { TaxModel, TokenTax } from "@/lib/tokenTax";

export type Measured = TaxModel & { languages: NonNullable<TaxModel["languages"]> };

const mean = (vals: number[]) => (vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0);

export const measured = (data: TokenTax): Measured[] =>
  data.models.filter((m): m is Measured => m.status === "measured" && m.languages !== null);

export const ratioOf = (m: TaxModel, lang: string): number | null => m.languages?.[lang]?.ratio ?? null;

/** One measure for a model in a language; the ratio unless another is asked for. */
export const valueOf = (m: TaxModel, lang: string, key: MeasureKey = "ratio"): number | null => MEASURES[key].value(m.languages?.[lang]);

/** A model's measure averaged over the languages it has. */
export function modelAverage(m: TaxModel, codes: string[], key: MeasureKey = "ratio"): number | null {
  const vals = codes.map((c) => valueOf(m, c, key)).filter((v): v is number => v !== null);
  return vals.length ? mean(vals) : null;
}

/** A language's tax averaged over every measured model. */
export const languageAverage = (data: TokenTax, code: string): number =>
  mean(measured(data).map((m) => ratioOf(m, code)).filter((v): v is number => v !== null));

export function headline(data: TokenTax) {
  const codes = data.languages.map((l) => l.code);
  const models = measured(data);
  const langs = data.languages.map((l) => ({ ...l, avg: languageAverage(data, l.code) })).sort((a, b) => b.avg - a.avg);
  const ranked = [...models].sort((a, b) => (modelAverage(a, codes) ?? Infinity) - (modelAverage(b, codes) ?? Infinity));
  return {
    models,
    codes,
    langs,
    mostTaxed: models.length ? langs[0] : null,
    fairest: ranked[0] ?? null,
    overall: mean(langs.map((l) => l.avg)),
  };
}

/** The models with the fairest value in a language; a shared tokenizer can tie, and every tied model gets the crown. */
export function fairestIn(data: TokenTax, code: string, key: MeasureKey = "ratio"): string[] {
  const vals = measured(data).map((m) => ({ name: m.model, v: valueOf(m, code, key) })).filter((x): x is { name: string; v: number } => x.v !== null);
  if (vals.length < 2) return [];
  const best = [...vals].sort((a, b) => fairer(key)(a.v, b.v))[0].v;
  return vals.filter((x) => x.v === best).map((x) => x.name);
}

/** The heat colours for a value of a measure, each step with its own ink; no value is a quiet raised cell. */
export function heatStyle(v: number | null, key: MeasureKey = "ratio") {
  if (v === null) return { background: "var(--color-raised)", color: "var(--color-fg-muted)" };
  const step = heatStep(key, v);
  return { background: `var(--color-heat-${step})`, color: `var(--color-on-heat-${step})` };
}

export type TaxSortKey = "avg" | "cost" | `lang:${string}`;
export interface TaxSort { key: TaxSortKey; flip: boolean }

/** Fairest first for every key (cheapest first for cost); `flip` reverses. Models without the value sink. */
export function sortMeasured(models: Measured[], sort: TaxSort, codes: string[], key: MeasureKey = "ratio"): Measured[] {
  const value = (m: Measured) => (sort.key === "avg" ? modelAverage(m, codes, key) : valueOf(m, sort.key.slice(5), key));
  const order = fairer(key);
  return [...models].sort((a, b) => {
    const x = value(a), y = value(b);
    if (x === null || y === null) return x === null ? 1 : -1;
    return sort.flip ? order(y, x) : order(x, y);
  });
}
