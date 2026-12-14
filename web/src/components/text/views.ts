import { copy } from "@/copy/en";

const s = copy.sections;
/** The Text views, each its own page: the leaderboard is the home page. */
export const TEXT_VIEWS = [
  { key: "leaderboard", path: "", label: s.leaderboard.short, title: s.leaderboard.title, lead: s.leaderboard.lead },
  { key: "languages", path: "languages/", label: s.languages.short, title: s.languages.title, lead: s.languages.lead },
  { key: "progress", path: "progress/", label: s.progress.short, title: s.progress.title, lead: s.progress.lead },
  { key: "cost", path: "cost/", label: s.cost.short, title: s.cost.title, lead: s.cost.lead },
  { key: "writing", path: "writing/", label: s.writing.short, title: s.writing.title, lead: s.writing.lead },
] as const;

export type TextView = (typeof TEXT_VIEWS)[number]["key"];
