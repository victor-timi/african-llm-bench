import { useState } from "react";
import { Badge } from "@/components/Badge";
import { copy, fill } from "@/copy/en";
import { IconButton } from "@/components/charts/IconButton";
import { SentenceRow } from "@/components/tokentax/examples/SentenceRow";
import type { Pieces } from "@/components/tokentax/examples/useExamples";
import type { TaxExamples } from "@/lib/tokenTax";

const PAGE = 8;
const t = copy.tokenTax.example;
const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

interface Props { examples: TaxExamples; pieces: Pieces | null; lang: string; model: string; index: number; onPick: (i: number) => void }

/** Every sampled sentence, searchable in English or the picked language and paged; each row shows the picked model's count in English and the language. */
export function SentenceList({ examples, pieces, lang, model, index, onPick }: Props) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(Math.floor(index / PAGE));
  const en = examples.sentences.en ?? [];
  const counts = examples.models.find((m) => m.model === model)?.counts;
  const q = plain(query.trim());
  const hits = en.map((_, i) => i).filter((i) => !q || plain(en[i]).includes(q) || plain(examples.sentences[lang]?.[i] ?? "").includes(q));
  const pages = Math.max(1, Math.ceil(hits.length / PAGE));
  const at = Math.min(page, pages - 1);
  const shown = hits.slice(at * PAGE, at * PAGE + PAGE);
  return (
    <section className="card flex flex-col gap-3 self-start p-4 lg:sticky lg:top-[calc(var(--nav-h)+var(--tabs-h)+1rem)] lg:h-[calc(100dvh-var(--nav-h)-var(--tabs-h)-2rem)]" aria-label={t.sentences}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="title text-fg">{t.sentences}</h3>
        <Badge tone="neutral" icon="list">{fill(t.found, { n: hits.length })}</Badge>
      </div>
      <div className="fx relative flex h-10 items-center rounded-full bg-raised focus-within:bg-surface focus-within:shadow-[0_0_0_2px_var(--color-accent)]">
        <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3.5 size-4 text-fg-muted" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" aria-hidden="true"><path d="M7 12a5 5 0 100-10 5 5 0 000 10zM14 14l-3.5-3.5" /></svg>
        <input type="text" inputMode="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} placeholder={t.search} aria-label={t.search}
          className="h-full w-full min-w-0 appearance-none rounded-full bg-transparent pr-4 pl-10 text-sm text-fg outline-none placeholder:text-fg-faint" />
      </div>
      <ul className="flex h-[30rem] flex-col gap-1 overflow-y-auto lg:h-auto lg:min-h-0 lg:flex-1">
        {shown.map((i) => (
          <li key={i}>
            <SentenceRow n={i + 1} text={en[i]} lang={lang} en={counts?.en?.[i]} xx={counts?.[lang]?.[i]} pieces={pieces?.[lang]?.[i]} on={i === index} onPick={() => onPick(i)} />
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
        <span className="text-sm text-fg-muted">{fill(t.page, { n: at + 1, total: pages })}</span>
        <span className="flex items-center gap-2">
          <IconButton icon="left" label={copy.tokenTax.previous} disabled={at === 0} onClick={() => setPage(at - 1)} />
          <IconButton icon="right" label={copy.tokenTax.next} disabled={at >= pages - 1} onClick={() => setPage(at + 1)} />
        </span>
      </div>
    </section>
  );
}
