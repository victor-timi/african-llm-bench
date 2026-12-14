import { useState } from "react";
import { copy, fill } from "@/copy/en";
import { Select } from "@/components/ui/Select";
import { Segmented } from "@/components/ui/Segmented";
import { SectionHead } from "@/components/ui/SectionHead";
import { YearRow } from "@/components/tokentax/YearRow";
import type { TokenTax } from "@/lib/tokenTax";
import { measured, type Measured } from "@/lib/tokenTaxStats";

const t = copy.tokenTax.yearly;
const CHEAPEST = "cheapest";
const VOLUMES = { "100k": 100_000, "1m": 1_000_000, "10m": 10_000_000 } as const;
type Volume = keyof typeof VOLUMES;

/** The input bill for a year of sentences, per language against English, for the cheapest model after the tax in each language or one picked model, at a chosen monthly volume. Local models have no list price and are left out. */
export function TaxYearly({ data }: { data: TokenTax }) {
  const [pick, setPick] = useState(CHEAPEST);
  const [volume, setVolume] = useState<Volume>("1m");
  const year = (usdPer1k: number) => usdPer1k * (VOLUMES[volume] / 1000) * 12;
  const paid = measured(data).filter((m) => m.languages[data.baseline]?.usd_per_1k);
  const options = [{ key: CHEAPEST, label: t.cheapest }, ...paid.map((m) => ({ key: m.model, label: m.label }))];
  const rows = data.languages.flatMap((l) => {
    const by = (m: Measured) => m.languages[l.code]?.usd_per_1k ?? Infinity;
    const m = pick === CHEAPEST ? [...paid].sort((a, b) => by(a) - by(b))[0] : paid.find((x) => x.model === pick);
    const c = m?.languages[l.code], en = m?.languages[data.baseline];
    return m && c && en ? [{ l, m, en: year(en.usd_per_1k), xx: year(c.usd_per_1k) }] : [];
  });
  const top = Math.max(...rows.map((r) => r.xx), 1e-9);
  return (
    <section className="card flex flex-col gap-5" aria-labelledby="tax-yearly">
      <SectionHead id="tax-yearly" eyebrow={t.eyebrow} title={t.title} note={fill(t.note, { n: VOLUMES[volume].toLocaleString("en-GB") })}>
          <Segmented<Volume> label={t.volume} value={volume} options={(Object.keys(VOLUMES) as Volume[]).map((k) => ({ key: k, label: t.volumes[k] }))} onChange={setVolume} />
          <Select label={t.model} value={pick} options={options} onChange={setPick} />
      </SectionHead>
      <ul className="flex flex-col gap-3">
        {rows.map((r) => <YearRow key={r.l.code} code={r.l.code} name={r.l.name} m={r.m} en={r.en} xx={r.xx} top={top} />)}
      </ul>
    </section>
  );
}
