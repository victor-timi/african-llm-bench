import { copy } from "@/copy/en";

export interface TableRow {
  key: string;
  label: string;
  value: string;
  colour?: string;
}

/** The chart's figures as a plain table, the accessible view of every chart. */
export function ChartTable({ rows }: { rows: TableRow[] }) {
  return (
    <div className="h-full overflow-y-auto rounded-xl bg-sunken">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 bg-sunken text-fg-muted">
          <tr><th className="px-4 py-2.5 font-medium">{copy.chart.model}</th><th className="px-4 py-2.5 font-medium">{copy.chart.value}</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key} className="fx border-t border-line hover:bg-raised">
              <td className="px-4 py-2.5 text-fg">
                {r.colour ? <span className="mr-2 inline-block size-2.5 rounded-full" style={{ background: r.colour }} aria-hidden="true" /> : null}
                {r.label}
              </td>
              <td className="px-4 py-2.5 text-fg">{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
