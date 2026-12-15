import { useState, type ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Icon, type ICONS } from "@/components/Badge";
import { CardHeader } from "@/components/ui/CardHeader";
import { Sheet } from "@/components/ui/Sheet";
import { OpenModel, useOpenModel } from "@/components/progress/changes/rows";

interface Props {
  title: string;
  icon: keyof typeof ICONS;
  /** The rows on the card; the card shows the first few. */
  rows: ReactNode[];
  /** Shown when there are no rows. */
  empty: ReactNode;
  eyebrow: string;
  /** The dialog's figures and table, opened from the header arrow. */
  lead: ReactNode;
  table: ReactNode;
}

const SHOWN = 5;

/** One list of changes: the first rows on the card, and the full table in a dialog from the header. */
export function ChangeCard({ title, icon, rows, empty, eyebrow, lead, table }: Props) {
  const [all, setAll] = useState(false);
  const open = useOpenModel();
  return (
    <section className="card flex flex-col gap-3 pt-5">
      <CardHeader icon={icon} title={title} count={rows.length}>
        {rows.length > SHOWN ? (
          <button type="button" onClick={() => setAll(true)} aria-haspopup="dialog" aria-label={fill(copy.progress.showAllOf, { list: title })} title={copy.progress.showAll}
            className="fx grid size-9 flex-none place-items-center rounded-full bg-raised text-accent outline-none hover:bg-raised-2 focus-visible:ring-2 focus-visible:ring-accent-fill">
            <Icon name="arrow" className="size-4" />
          </button>
        ) : null}
      </CardHeader>
      {rows.length ? <ul className="flex flex-col">{rows.slice(0, SHOWN)}</ul> : empty}
      <Sheet open={all} onClose={() => setAll(false)} eyebrow={eyebrow} title={title} closeLabel={copy.compare.close} lead={lead}
        icon={<span className="tile grid size-12 flex-none place-items-center rounded-[14px]"><Icon name={icon} className="size-5" /></span>}>
        <OpenModel.Provider value={(n) => { setAll(false); open?.(n); }}>{table}</OpenModel.Provider>
      </Sheet>
    </section>
  );
}
