import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { copy } from "@/copy/en";
import { downloadChart } from "@/components/charts/downloadSvg";
import { IconButton } from "@/components/charts/IconButton";
import { ChartTable, type TableRow } from "@/components/charts/ChartTable";

export type { TableRow };

interface Props {
  id: string;
  title: string;
  note: string;
  height: number;
  rows: TableRow[];
  children: ReactNode;
  swatch?: string;
  footer?: ReactNode;
}

/** A chart with its title, the one-line reading note, and the table, link and image actions. */
export function ChartCard({ id, title, note, height, rows, children, swatch = "var(--color-accent-fill)", footer }: Props) {
  const [asTable, setAsTable] = useState(false);
  const [copied, setCopied] = useState(false);
  const body = useRef<HTMLElement>(null);

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${location.origin}${location.pathname}#${id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <figure id={id} className="card flex min-w-0 scroll-mt-36 flex-col gap-5 pt-5" ref={body}>
      {/* The note sits under the title and buttons at full width on phones, and beside the buttons from sm up. */}
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 sm:gap-y-1">
        <h3 className="title flex items-center gap-3 self-center max-sm:text-xl">
          <span className="size-3 flex-none rounded-[4px]" style={{ background: swatch }} aria-hidden="true" />
          {title}
        </h3>
        <div className="flex shrink-0 gap-1.5 sm:row-span-2">
          <IconButton label={copy.chart.table} icon={asTable ? "chart" : "table"} pressed={asTable} onClick={() => setAsTable(!asTable)} />
          <IconButton label={copy.chart.link} icon={copied ? "check" : "link"} onClick={copyLink} />
          <IconButton label={copy.chart.download} icon="image" onClick={() => body.current && downloadChart(body.current, id)} disabled={asTable} />
        </div>
        <p className="col-span-2 text-sm text-fg-muted sm:col-span-1">{note}</p>
      </header>
      <div style={{ height }} className="relative">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={asTable ? "table" : "chart"} className="absolute inset-0"
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
            {asTable ? <ChartTable rows={rows} /> : children}
          </motion.div>
        </AnimatePresence>
      </div>
      {footer}
    </figure>
  );
}
