import { copy } from "@/copy/en";
import { formatUsdFine } from "@/lib/format";
import type { TaxModel } from "@/lib/tokenTax";

/** Open models blue, closed amber, as on every other page. */
export const dot = (m: TaxModel) => (m.open_weights ? "var(--color-series-1)" : "var(--color-series-2)");

/** Input cost per 1,000 sentences at one precision; local models have no list price. */
export const costText = (v: number | undefined) => (v === undefined ? "–" : v === 0 ? copy.tokenTax.local : formatUsdFine(v));
