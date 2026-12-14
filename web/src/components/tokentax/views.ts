import { copy } from "@/copy/en";

const s = copy.tokenTax.sections;
/** The Token tax views, each its own page under /token-tax/: the leaderboard is the section's first page. */
export const TAX_VIEWS = [
  { key: "leaderboard", path: "", label: s.leaderboard.short, title: s.leaderboard.title, lead: s.leaderboard.lead },
  { key: "languages", path: "languages/", label: s.languages.short, title: s.languages.title, lead: s.languages.lead },
  { key: "cost", path: "cost/", label: s.cost.short, title: s.cost.title, lead: s.cost.lead },
  { key: "examples", path: "examples/", label: s.examples.short, title: s.examples.title, lead: s.examples.lead },
] as const;

export type TaxView = (typeof TAX_VIEWS)[number]["key"];
