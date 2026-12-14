import { copy, fill } from "@/copy/en";
import { PanelTitle } from "@/components/ui/PanelTitle";
import { Icon } from "@/components/Badge";
import type { TaxExamples } from "@/lib/tokenTax";

const t = copy.tokenTax;

/** Every tokenizer's count for the shown sentence in English and the picked language, fewest first; the picked model is lit. */
export function SentenceCounts({ examples, lang, index, eyebrow, model, onPick }: { examples: TaxExamples; lang: string; index: number; eyebrow: string; model: string; onPick: (m: string) => void }) {
  const rows = examples.models
    .map((m) => ({ m, en: m.counts.en?.[index] ?? 0, xx: m.counts[lang]?.[index] ?? 0 }))
    .sort((a, b) => a.xx - b.xx);
  const top = Math.max(...rows.map((r) => r.xx), 1);
  return (
    <section aria-label={t.example.byModel}
      className="card flex min-w-0 flex-col gap-3 self-start p-4 lg:col-start-2 xl:sticky xl:col-start-3 xl:top-[calc(var(--nav-h)+var(--tabs-h)+1rem)] xl:max-h-[calc(100dvh-var(--nav-h)-var(--tabs-h)-2rem)]">
      <PanelTitle eyebrow={eyebrow} title={t.example.byModel} />
      <ul className="no-scrollbar -mx-1 flex min-h-0 flex-col gap-1 overflow-y-auto px-1">
        {rows.map(({ m, en, xx }) => {
          const on = m.model === model;
          return (
            <li key={m.model}>
              <button type="button" onClick={() => onPick(m.model)} aria-pressed={on}
                className={`fx flex w-full cursor-pointer flex-col gap-1.5 rounded-[12px] px-3 py-2 text-left text-sm outline-none focus-visible:shadow-[0_0_0_2px_var(--color-accent)] ${on ? "bg-head text-on-head" : "hover:bg-raised"}`}>
                <span className="flex items-center justify-between gap-3">
                  <span className={`flex min-w-0 items-center gap-2 font-semibold ${on ? "text-on-head" : "text-fg"}`}>{on ? <Icon name="check" className="size-4 flex-none text-accent-fill" /> : null}{m.label}</span>
                  <span className={`font-semibold tabular-nums ${on ? "text-on-head" : "text-fg"}`} title={fill(t.example.vsEnglishCount, { en })}>{xx}</span>
                </span>
                <span className={`block h-1.5 overflow-hidden rounded-full ${on ? "bg-on-head/20" : "bg-raised-2"}`} aria-hidden="true">
                  <span className="cost-bar block h-full rounded-full bg-accent-fill" style={{ width: `${(xx / top) * 100}%` }} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
