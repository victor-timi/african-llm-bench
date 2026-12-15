import { Fragment } from "react";
import { Icon, type ICONS } from "@/components/Badge";

export type Tile = { icon: keyof typeof ICONS; label: string; value: string };

/** Figures as a table: each group under its own heading row, a measure and its value per row. */
export function FigureTable({ groups }: { groups: { title: string; rows: Tile[] }[] }) {
  return (
    <table className="w-full border-separate border-spacing-0 text-left">
      <tbody>
        {groups.map((g, gi) => (
          <Fragment key={g.title}>
            <tr className={gi ? "h-11 align-bottom" : "h-9"}>
              <th scope="colgroup" colSpan={2} className="pb-1 text-left text-sm font-semibold text-fg-muted">{g.title}</th>
            </tr>
            {g.rows.map((r) => (
              <tr key={r.label} className="h-11">
                <th scope="row" className="text-left font-normal text-fg">
                  <span className="flex items-center gap-2.5"><Icon name={r.icon} className="size-3.5 flex-none text-accent" />{r.label}</span>
                </th>
                <td className="w-28 text-left font-semibold tabular-nums text-fg">{r.value}</td>
              </tr>
            ))}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}
