import { copy } from "@/copy/en";

/** The model column's header in every model table: the rank chip, the name and how many rows show. */
export function ModelHead({ count }: { count: number }) {
  return (
    <th className="sticky left-0 z-2 pr-2 pl-3 font-semibold md:pr-3 md:pl-4">
      <span className="inline-flex items-center gap-2.5">
        <span className="grid h-6 min-w-8 place-items-center rounded-full bg-accent-fill px-1.5 text-sm font-bold text-on-accent">#</span>
        {copy.table.model}
        <span className="hidden rounded-full bg-on-head/15 px-2 py-0.5 text-sm tabular-nums md:inline">{count}</span>
      </span>
    </th>
  );
}
