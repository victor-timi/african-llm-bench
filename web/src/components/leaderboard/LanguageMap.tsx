import { copy, fill } from "@/copy/en";
import { AfricaMap } from "@/components/map/AfricaMap";
import { languageHighlights } from "@/lib/highlights";
import { LensTile } from "@/components/leaderboard/LensTile";
import { LanguageChips } from "@/components/ui/LanguageChips";
import type { Leaderboard } from "@/lib/data";

interface Props { data: Leaderboard; lang: string; onPick: (code: string) => void }

/** The language filter as a map and chips: picking a region or a chip filters the table, with the best, best open, best value and best reasoning model for that choice. */
export function LanguageMap({ data, lang, onPick }: Props) {
  const name = data.languages.find((l) => l.code === lang)?.name ?? copy.text.allLanguages;
  const lenses = languageHighlights(data, lang);
  const options = [{ code: "all", name: copy.board.allLanguages }, ...data.languages];

  return (
    <div className="card grid items-center gap-6 md:grid-cols-[15rem_minmax(0,1fr)] lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="hidden md:block"><AfricaMap active={lang} onPick={(c) => onPick(c === lang ? "all" : c)} /></div>
      <div className="flex min-w-0 flex-col gap-5">
        <LanguageChips options={options} value={lang} onPick={onPick} label={copy.board.language} />
        <section aria-label={fill(copy.text.picksFor, { lang: name })} className="flex flex-col gap-3">
          <h3 className="label text-fg-faint">{fill(copy.text.picksFor, { lang: name })}</h3>
          <div className="grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
            {lenses.map((h) => <LensTile key={h.lens} h={h} />)}
          </div>
        </section>
      </div>
    </div>
  );
}
