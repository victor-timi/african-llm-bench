import { useRef, useState } from "react";
import { PanelTitle } from "@/components/ui/PanelTitle";
import { motion } from "motion/react";
import { copy, fill } from "@/copy/en";
import { Badge, Icon } from "@/components/Badge";
import { LanguageChips } from "@/components/ui/LanguageChips";
import { MotionRoot } from "@/components/ui/MotionRoot";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { SentenceCounts } from "@/components/tokentax/examples/SentenceCounts";
import { SentenceList } from "@/components/tokentax/examples/SentenceList";
import { MarksInsight } from "@/components/tokentax/examples/MarksInsight";
import { ListSkeleton, PiecesFailed, SentencesFailed } from "@/components/tokentax/examples/ExampleStates";
import { TokenPieces } from "@/components/tokentax/examples/TokenPieces";
import { loneMarkShare } from "@/lib/loneMark";
import { useExamples } from "@/components/tokentax/examples/useExamples";
import type { TokenTax } from "@/lib/tokenTax";
import { headline, measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax;

/** Every sampled FLORES+ sentence, searchable and paged, split into the tokens the picked model sees in English and every language, with lone tone marks marked and every tokenizer's count beside them. */
export function SentenceExplorer({ data, base }: { data: TokenTax; base: string }) {
  const models = measured(data).filter((m) => m.method === "tokenizer");
  const [lang, setLang] = useState(headline(data).mostTaxed?.code ?? data.languages[0]?.code ?? "");
  const [chosen, setChosen] = useState<number | null>(null);
  const [model, pickModel] = useState(headline(data).fairest?.model ?? models[0]?.model ?? "");
  const detail = useRef<HTMLElement>(null);
  /** On stacked layouts, brings the pieces into view when a pick changes them off screen; wide screens keep every panel beside the pieces. */
  const reveal = () => requestAnimationFrame(() => {
    const el = detail.current;
    if (matchMedia("(min-width: 80rem)").matches) return;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  });
  const setIndex = (i: number) => { setChosen(i); reveal(); };
  const setModel = (m: string) => { pickModel(m); reveal(); };
  const { examples, pieces, state, retry } = useExamples(base, model);
  const index = chosen ?? Math.max(0, examples?.sentences.en?.indexOf(data.example?.en ?? "") ?? 0);
  const m = models.find((x) => x.model === model);
  const order = [{ code: data.baseline, name: t.example.english }, ...data.languages.filter((l) => l.code === lang), ...data.languages.filter((l) => l.code !== lang)];
  const counts = examples?.models.find((x) => x.model === model)?.counts;
  const en = counts?.en?.[index] ?? 0, xx = counts?.[lang]?.[index] ?? 0;
  const name = data.languages.find((l) => l.code === lang)?.name ?? "";
  const { marks, total } = loneMarkShare(pieces?.[lang]);
  return (
    <MotionRoot>
      <div className="flex flex-col gap-5">
        <div className="card flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
          <LanguageChips options={data.languages} value={lang} onPick={setLang} label={t.language} allCode="" />
          <span className="flex items-center gap-3">
            <span className="label" aria-hidden="true">{t.modelPick}</span>
            <Select label={t.modelPick} value={model} options={models.map((x) => ({ key: x.model, label: x.label }))} onChange={setModel} />
          </span>
        </div>
        <MarksInsight state={state.pieces} marks={marks} total={total} sentences={m?.sentences ?? 0} model={m?.label ?? ""} lang={name} />
        <div className="grid min-h-[40rem] grid-cols-1 gap-5 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)_17rem]">
          {state.examples === "error" ? <SentencesFailed onRetry={() => retry("examples")} /> : <>
          {examples ? <SentenceList examples={examples} pieces={pieces} lang={lang} model={model} index={index} onPick={setIndex} /> : <ListSkeleton />}
          <section ref={detail} className="card flex min-w-0 scroll-mt-[calc(var(--nav-h)+var(--tabs-h)+1rem)] flex-col gap-4 p-4" aria-label={fill(t.sentence, { n: index + 1 })}>
            <PanelTitle eyebrow={fill(t.sentence, { n: String(index + 1).padStart(3, "0") })} title={fill(t.example.title, { lang: name })}>
              {examples ? (
                <span className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex h-9 items-center gap-2 rounded-full bg-head py-1 pr-3.5 pl-1 text-sm font-semibold text-on-head">
                    <span className="grid h-7 place-items-center rounded-full bg-accent-fill px-2.5 tabular-nums text-on-accent">{fill(t.example.multiple, { value: (xx / Math.max(en, 1)).toFixed(2) })}</span>
                    {t.example.vsEnglish}
                  </span>
                  <Badge tone="neutral" icon="ruler">{m?.label}</Badge>
                </span>
              ) : <Skeleton className="h-9 w-56" />}
            </PanelTitle>
            {state.pieces === "error" ? <PiecesFailed model={m?.label ?? model} onRetry={() => retry("pieces")} /> : order.map((l, i) => (
              <motion.div key={`${l.code}-${index}-${model}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: i * 0.05, ease: [0.2, 0.7, 0.2, 1] }}>
                <TokenPieces code={l.code} name={l.name} text={examples?.sentences[l.code]?.[index] ?? ""} pieces={pieces?.[l.code]?.[index] ?? null} picked={l.code === lang} />
              </motion.div>
            ))}
          </section>
          {examples ? <SentenceCounts examples={examples} lang={lang} index={index} eyebrow={fill(t.sentence, { n: String(index + 1).padStart(3, "0") })} model={model} onPick={setModel} /> : null}
          </>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral" icon="list" wrap>{t.example.credit.source}</Badge>
          <Badge tone="neutral" icon="flask" wrap>{t.example.credit.makers}</Badge>
          <Badge tone="ok" icon="open" wrap>{t.example.credit.licence}</Badge>
          <Badge tone="neutral" icon="ruler" wrap>{t.example.credit.shared}</Badge>
          <a href={`${base}docs/token-tax/#licence-of-the-published-sentences`} className="fx inline-flex h-7 items-center gap-1.5 rounded-full bg-head px-3 text-sm font-medium text-on-head hover:bg-accent-fill hover:text-on-accent">
            {t.example.creditLink}<Icon name="arrow" className="size-3.5" />
          </a>
        </div>
      </div>
    </MotionRoot>
  );
}
