import { share } from "@/copy/share";
import { fill } from "@/copy/en";
import { TAX_VIEWS } from "@/components/tokentax/views";
import { fairestIn, headline, measured, ratioOf, valueOf, type Measured } from "@/lib/tokenTaxStats";
import type { TokenTax } from "@/lib/tokenTax";
import { times, type ShareCard } from "@/lib/share/card";

const c = share.cards;
type Line = { headline: string; caption: string };

/** The lone mark share for the model and language the Examples view opens on, over the whole sample. */
function examplesLine(lang: { code: string; name: string }, model: Measured): Line {
  const share = valueOf(model, lang.code, "loneMarks");
  if (share === null) return c.taxExamplesPlain;
  return { headline: fill(c.taxExamples.headline, { pct: (share * 100).toFixed(1), model: model.label, lang: lang.name }), caption: c.taxExamples.caption };
}

/** The share card of each Token tax view, each leading with that view's headline figure. */
export function taxCards(data: TokenTax | null): ShareCard[] {
  const h = data ? headline(data) : null;
  const lang = h?.mostTaxed;
  const lines: Record<string, Line> = {};
  if (data && h && lang) {
    const models = measured(data);
    const fairest = models.find((m) => m.model === fairestIn(data, lang.code)[0]);
    const worst = Math.max(...models.map((m) => ratioOf(m, lang.code) ?? 0));
    const opener = models.filter((m) => m.method === "tokenizer").find((m) => m.model === h.fairest?.model) ?? models.find((m) => m.method === "tokenizer");
    lines.leaderboard = { headline: fill(c.taxBoard.headline, { lang: lang.name, ratio: times(lang.avg) }), caption: fill(c.taxBoard.caption, { n: models.length }) };
    if (fairest) lines.languages = { headline: fill(c.taxLanguages.headline, { model: fairest.label, lang: lang.name, ratio: times(ratioOf(fairest, lang.code) ?? 0) }), caption: c.taxLanguages.caption };
    lines.cost = { headline: fill(c.taxCost.headline, { lang: lang.name, ratio: times(worst) }), caption: c.taxCost.caption };
    lines.examples = opener ? examplesLine(lang, opener) : c.taxExamplesPlain;
  }
  return TAX_VIEWS.map((v) => ({ slug: `token-tax-${v.key}`, path: `token-tax/${v.path}`, eyebrow: [share.tokenTax, v.label], ...(lines[v.key] ?? c.empty) }));
}
