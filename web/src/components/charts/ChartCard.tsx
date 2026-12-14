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
      <header className="flex items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h3 className="title flex items-center gap-3">
            <span className="size-3 flex-none rounded-[4px]" style={{ background: swatch }} aria-hidden="true" />
            {title}
          </h3>
          <p className="text-sm text-fg-muted">{note}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <IconButton label={copy.chart.table} icon={asTable ? "chart" : "table"} pressed={asTable} onClick={() => setAsTable(!asTable)} />
          <IconButton label={copy.chart.link} icon={copied ? "check" : "link"} onClick={copyLink} />
          <IconButton label={copy.chart.download} icon="image" onClick={() => body.current && downloadChart(body.current, id)} disabled={asTable} />
        </div>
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
