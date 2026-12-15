import { useRef, type ReactNode } from "react";
import { copy, fill } from "@/copy/en";
import { Badge, Icon } from "@/components/Badge";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollEdges } from "@/components/contents/useScrollEdges";
import { SearchBox } from "@/components/leaderboard/SearchBox";

interface Props {
  query: string;
  onQuery: (v: string) => void;
  shown: number;
  total: number;
  filtered: boolean;
  reset: () => void;
  children: ReactNode;
}

const b = copy.board;

/** The pinned bar under the header and tabs: search and the result count, then the controls in a strip that scrolls sideways with chevrons when it runs out of room, and reset last. */
export function FilterShell({ query, onQuery, shown, total, filtered, reset, children }: Props) {
  const strip = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(strip);
  return (
    <div data-pinned-bar className="bleed sticky top-[calc(var(--nav-h)+var(--tabs-h))] z-20 border-b border-line bg-page py-2.5">
      <div className="flex flex-col gap-2 min-[120rem]:flex-row min-[120rem]:items-center">
        <div className="flex items-center gap-2">
          <SearchBox value={query} onChange={onQuery} />
          <Badge tone="neutral" icon="list">{fill(b.results, { n: shown, total })}</Badge>
        </div>
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {edges.overflows ? <IconButton icon="left" label={copy.contents.earlier} disabled={edges.atStart} onClick={() => edges.step(-1)} /> : null}
          <div ref={strip} className="-m-1 flex min-w-0 flex-1 items-center gap-3 overflow-x-auto p-1 [scrollbar-width:none]">
            {children}
            <button type="button" onClick={reset} disabled={!filtered} style={{ marginLeft: "auto" }}
              className="fx inline-flex h-10 flex-none items-center gap-2 rounded-full bg-raised px-4 text-sm font-semibold text-fg hover:bg-raised-2 focus-visible:-outline-offset-2 disabled:cursor-default disabled:opacity-50 disabled:hover:bg-raised">
              <Icon name="reset" className="size-4" />{b.reset}
            </button>
          </div>
          {edges.overflows ? <IconButton icon="right" label={copy.contents.later} disabled={edges.atEnd} onClick={() => edges.step(1)} /> : null}
        </div>
      </div>
    </div>
  );
}
