import { copy, fill } from "@/copy/en";
import type { ModelResult } from "@/lib/data";
import { formatUsd } from "@/lib/format";
import { isFree } from "@/lib/costPicks";

/** A model's cost per 1,000 answers, or "Free" when it has no list price and runs on your own machine. */
export const costLabel = (m: ModelResult) => (isFree(m) ? copy.cost.free : formatUsd(m.usage.cost_per_1k));

/** The cost line under a model name: the price per 1,000 answers, or that it is free to run yourself. */
export const costNote = (m: ModelResult) => (isFree(m) ? copy.hero.freeNote : fill(copy.hero.valueNote, { cost: formatUsd(m.usage.cost_per_1k) }));
