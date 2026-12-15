import { copy, fill } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { TaxChip } from "@/components/tokentax/TaxChip";
import { CostValue } from "@/components/tokentax/TaxBadges";
import { MEASURES } from "@/lib/taxMeasures";
import type { TaxCell, TokenTax } from "@/lib/tokenTax";
import type { Measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;
const fmt = (v: number | null | undefined, f: (n: number) => string) => (v === null || v === undefined ? "–" : f(v));

const COLUMNS: { key: string; label: string; cell: (c: TaxCell | undefined, baseline: boolean) => React.ReactNode }[] = [
  { key: "tps", label: t.board.tokens, cell: (c) => fmt(c?.tokens_per_sentence, (v) => v.toFixed(1)) },
  { key: "ratio", label: t.measures.ratio, cell: (c, b) => (b ? fmt(c?.ratio, MEASURES.ratio.format) : <TaxChip value={c?.ratio ?? null} />) },
  { key: "word", label: t.measures.perWord, cell: (c) => fmt(c?.tokens_per_word, MEASURES.perWord.format) },
  { key: "chars", label: t.measures.charsPerToken, cell: (c) => fmt(c?.chars_per_token, MEASURES.charsPerToken.format) },
  { key: "marks", label: t.measures.loneMarks, cell: (c) => fmt(c?.lone_marks, MEASURES.loneMarks.format) },
  { key: "window", label: t.measures.window, cell: (c) => fmt(c?.words_in_window, (v) => v.toLocaleString("en-GB")) },
  { key: "cost", label: t.cost, cell: (c) => <CostValue v={c?.usd_per_1k} /> },
];

/** One model in English and every language: tokens per sentence, the tax, tokens per word, characters per token, lone tone marks, words in a 128k window and cost, with how and on how much it was counted. */
export function TaxDetail({ data, m }: { data: TokenTax; m: Measured }) {
  const rows = [{ code: data.baseline, name: t.example.english }, ...data.languages];
  return (
    <div className="flex flex-col gap-3 py-4 md:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4><Badge tone="accent" icon="ruler">{fill(t.board.detail, { model: m.label })}</Badge></h4>
        <span className="flex flex-wrap gap-1.5">
          <Badge tone="neutral" icon="flask">{t.board.method[m.method]}</Badge>
          <Badge tone="neutral" icon="list">{fill(t.board.sample, { n: m.sentences })}</Badge>
        </span>
      </div>
      <div className="card overflow-x-auto p-4">
        <table className="w-full min-w-[58rem] table-fixed text-left text-sm">
          <thead className="text-fg-muted">
            <tr className="h-10 align-bottom">
              <th className="w-32 pb-2 font-normal">{t.language}</th>
              {COLUMNS.map((c) => <th key={c.key} className="pb-2 font-normal">{c.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((l) => {
              const baseline = l.code === data.baseline;
              return (
                <tr key={l.code} className="h-12 border-t border-line">
                  <td className={`text-fg ${baseline ? "" : "font-semibold"}`}>{l.name}</td>
                  {COLUMNS.map((c) => <td key={c.key} className="tabular-nums text-fg">{c.cell(m.languages[l.code], baseline)}</td>)}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
