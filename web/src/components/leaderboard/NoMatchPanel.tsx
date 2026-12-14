import { copy } from "@/copy/en";
import { StatusPanel } from "@/components/ui/StatusPanel";

/** A board with every model filtered out: the search tile, the message and one action that clears the filters. */
export function NoMatchPanel({ onReset }: { onReset: () => void }) {
  return (
    <div className="card">
      <StatusPanel icon="search" title={copy.board.noMatch} action={copy.board.reset} onAction={onReset} />
    </div>
  );
}
