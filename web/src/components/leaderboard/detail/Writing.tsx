import { copy, fill } from "@/copy/en";
import { Meter } from "@/components/ui/Meter";
import type { Leaderboard, ModelResult } from "@/lib/data";
import { formatPct } from "@/lib/format";

const d = copy.detail;

/** The judge score as five dots, filled to the rounded score. */
function JudgeDots({ score }: { score: number }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <span key={i} className={`size-2 rounded-full ${i < Math.round(score) ? "bg-accent" : "bg-raised-2"}`} />)}
      </span>
      <span className="tabular-nums text-fg">{fill(d.judge, { score: score.toFixed(1) })}</span>
    </span>
  );
}

/** The writing judge per language: the judge's score and how often the answer came back in the right language. */
export function Writing({ data, m }: { data: Leaderboard; m: ModelResult }) {
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 text-left">
      <thead>
        <tr className="h-9">
          <th scope="col" className="w-[34%] text-left text-sm font-semibold text-fg-muted">{copy.writing.language}</th>
          <th scope="col" className="w-[36%] text-left text-sm font-semibold text-fg-muted">{d.judgeColumn}</th>
          <th scope="col" className="text-left text-sm font-semibold whitespace-nowrap text-fg-muted">{d.rightLanguageColumn}</th>
        </tr>
      </thead>
      <tbody>
        {data.languages.map((l) => {
          const w = m.writing[l.code];
          return (
            <tr key={l.code} className="h-11">
              <td className="leading-tight text-fg">{l.name}</td>
              <td className="text-fg">{w?.judge != null ? <JudgeDots score={w.judge} /> : "–"}</td>
              <td className="text-fg">
                {w?.lang_match != null ? (
                  <span className="flex items-center gap-2.5"><Meter value={w.lang_match * 100} className="w-14" /><span className="tabular-nums">{formatPct(w.lang_match)}</span></span>
                ) : "–"}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
