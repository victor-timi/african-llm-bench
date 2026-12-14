import { share } from "@/copy/share";
import { fill } from "@/copy/en";
import { TEXT_VIEWS } from "@/components/text/views";
import { VALUE_GAP } from "@/lib/costPicks";
import { formatDate, formatScore, formatUsd } from "@/lib/format";
import { languageHighlights } from "@/lib/highlights";
import type { History, Leaderboard } from "@/lib/data";
import type { ShareCard } from "@/lib/share/card";

const c = share.cards;
type Line = { headline: string; caption: string };

function languagesLine(data: Leaderboard): Line {
  const best = data.languages.map((l) => ({ name: l.name, score: Math.max(...data.models.map((m) => m.langs[l.code]?.score ?? 0)) })).sort((a, b) => a.score - b.score);
  const low = best[0], high = best[best.length - 1];
  return { headline: fill(c.languages.headline, { low: low.name, lowScore: low.score.toFixed(1), high: high.name, highScore: high.score.toFixed(1) }), caption: c.languages.caption };
}

function progressLine(history: History | null): Line {
  const runs = history?.runs ?? [];
  if (runs.length < 2) return c.progressOne;
  return { headline: fill(c.progress.headline, { n: runs.length, date: formatDate(runs[0].run_date) }), caption: c.progress.caption };
}

function writingLine(data: Leaderboard): Line {
  const top = [...data.models].filter((m) => m.groups.writing).sort((a, b) => (b.groups.writing?.score ?? 0) - (a.groups.writing?.score ?? 0))[0];
  return top ? { headline: fill(c.writing.headline, { model: top.label, score: formatScore(top.groups.writing) }), caption: c.writing.caption } : c.empty;
}

/** The share card of each Text view, each leading with that view's headline figure. */
export function textCards(data: Leaderboard | null, history: History | null): ShareCard[] {
  const picks = data ? languageHighlights(data, "all") : [];
  const top = picks.find((h) => h.lens === "top"), value = picks.find((h) => h.lens === "value");
  const lines: Record<string, Line> = !data ? {} : {
    leaderboard: top ? { headline: fill(c.leaderboard.headline, { model: top.label, score: top.score.toFixed(1) }), caption: fill(c.leaderboard.caption, { n: data.models.length }) } : c.empty,
    languages: languagesLine(data),
    progress: progressLine(history),
    cost: value ? { headline: fill(c.cost.headline, { model: value.label, score: value.score.toFixed(1), cost: formatUsd(value.cost) }), caption: fill(c.cost.caption, { gap: VALUE_GAP }) } : c.empty,
    writing: writingLine(data),
  };
  return TEXT_VIEWS.map((v) => ({ slug: `text-${v.key}`, path: v.path, eyebrow: [share.text, v.label], ...(lines[v.key] ?? c.empty) }));
}
