import { Fragment } from "react";
import { Badge } from "@/components/Badge";
import { Crown } from "@/components/ui/Crown";
import { bestOf, SECTIONS, type FigureRow } from "@/components/leaderboard/compareRows";
import { copy } from "@/copy/en";
import { slotColour, type ModelResult } from "@/lib/data";

type Picked = { m: ModelResult; slot: number }[];

const Dot = ({ slot }: { slot: number }) => (
  <span className="size-2.5 flex-none rounded-full" style={{ background: slotColour(slot) }} aria-hidden="true" />
);

const Weights = ({ m }: { m: ModelResult }) =>
  m.open_weights ? <Badge tone="accent" icon="open">{copy.table.open}</Badge> : <Badge tone="neutral" icon="lock">{copy.table.closed}</Badge>;

/** A figure on one line; the winner of the row is bold with a crown after it. */
const Figure = ({ row, m, best }: { row: FigureRow; m: ModelResult; best: boolean }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap tabular-nums">
    <span className={best ? "font-semibold text-fg" : "text-fg"}>{row.value(m)}</span>
    {best && <Crown label={copy.compare.best} />}
  </span>
);

const ModelName = ({ m, slot }: { m: ModelResult; slot: number }) => (
  <span className="flex min-w-0 items-center gap-2"><Dot slot={slot} />{m.label}</span>
);

function WideFigures({ picked }: { picked: Picked }) {
  const models = picked.map((p) => p.m);
  const cols = picked.length + 1;
  const band = (title: string) => (
    <tr><th colSpan={cols} scope="colgroup" className="label bg-raised px-5 py-2 text-left">{title}</th></tr>
  );
  return (
    <div className="card hidden overflow-x-auto sm:block">
      <table className="w-full min-w-[720px] table-fixed border-collapse text-left">
        <caption className="sr-only">{copy.compare.figures}</caption>
        <colgroup><col className="w-60" />{picked.map(({ m }) => <col key={m.name} />)}</colgroup>
        <thead>
          <tr>
            <th scope="col" className="label px-5 py-4 align-bottom">{copy.compare.figures}</th>
            {picked.map(({ m, slot }) => (
              <th key={m.name} scope="col" className="px-4 py-4 align-bottom font-semibold text-fg"><ModelName m={m} slot={slot} /></th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SECTIONS.map((sec) => (
            <Fragment key={sec.title}>
            {band(sec.title)}
            {sec.rows.map((r) => {
              const best = bestOf(r, models);
              return (
                <tr key={r.label} className="fx border-t border-line hover:bg-sunken">
                  <th scope="row" className="whitespace-nowrap px-5 py-3 font-normal text-fg-muted">{r.label}</th>
                  {picked.map(({ m }) => <td key={m.name} className="px-4 py-3"><Figure row={r} m={m} best={best.has(m.name)} /></td>)}
                </tr>
              );
            })}
            </Fragment>
          ))}
          {band(copy.compare.sections.model)}
          <tr className="border-t border-line">
            <th scope="row" className="whitespace-nowrap px-5 py-3 font-normal text-fg-muted">{copy.models.weights}</th>
            {picked.map(({ m }) => <td key={m.name} className="px-4 py-3"><Weights m={m} /></td>)}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function PhoneFigures({ picked }: { picked: Picked }) {
  const models = picked.map((p) => p.m);
  const band = (title: string) => <p className="label bg-raised px-5 py-2">{title}</p>;
  return (
    <section className="card flex flex-col overflow-hidden sm:hidden" aria-label={copy.compare.figures}>
      <p className="label px-5 py-4">{copy.compare.figures}</p>
      {SECTIONS.map((sec) => (
        <div key={sec.title}>
          {band(sec.title)}
          <dl>
            {sec.rows.map((r) => {
              const best = bestOf(r, models);
              return (
                <div key={r.label} className="flex flex-col gap-2 border-t border-line px-5 py-3 first:border-t-0">
                  <dt className="text-sm text-fg-muted">{r.label}</dt>
                  {picked.map(({ m, slot }) => (
                    <dd key={m.name} className="flex items-center justify-between gap-3 text-fg">
                      <ModelName m={m} slot={slot} />
                      <Figure row={r} m={m} best={best.has(m.name)} />
                    </dd>
                  ))}
                </div>
              );
            })}
          </dl>
        </div>
      ))}
      {band(copy.compare.sections.model)}
      <dl className="flex flex-col gap-2 px-5 py-3">
        <dt className="text-sm text-fg-muted">{copy.models.weights}</dt>
        {picked.map(({ m, slot }) => (
          <dd key={m.name} className="flex items-center justify-between gap-3 text-fg"><ModelName m={m} slot={slot} /><Weights m={m} /></dd>
        ))}
      </dl>
    </section>
  );
}

/** The picked models' figures as one comparison table: grouped bands, one line per cell, a crown on each row's best value. */
export function CompareFigures({ picked }: { picked: Picked }) {
  return (
    <>
      <PhoneFigures picked={picked} />
      <WideFigures picked={picked} />
    </>
  );
}
