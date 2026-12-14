import { copy } from "@/copy/en";
import { Badge } from "@/components/Badge";
import { ModelRow } from "@/components/progress/ModelRow";
import { QuickPicks } from "@/components/progress/QuickPicks";
import { quickPicks } from "@/lib/quickPicks";

export interface PickModel { name: string; label: string; org: string; open: boolean }

interface Props {
  models: PickModel[];
  slots: Record<string, number>;
  colour: (slot: number) => string;
  onToggle: (name: string) => void;
  onSet: (names: string[]) => void;
  onFocus: (name?: string) => void;
  large?: boolean;
  /** The best-value line for the scores shown: each model beats every cheaper one. */
  valueNames: string[];
}

/** The models menu body: the quick-pick header, the list heading with Clear all, then one row per model. */
export function ModelList({ models, slots, colour, onToggle, onSet, onFocus, large = false, valueNames }: Props) {
  return (
    <>
      <QuickPicks picks={quickPicks(models, valueNames)} slots={slots} onSet={onSet} />
      <div className="flex flex-none items-center justify-between gap-3 px-4 pt-3 pb-1.5">
        <p className="flex items-center gap-2 text-sm font-semibold text-fg">
          {copy.progress.allModels}
          <Badge tone="neutral" icon="list">{models.length}</Badge>
        </p>
        <button type="button" onClick={() => onSet([])} disabled={!Object.keys(slots).length}
          className="fx h-8 flex-none rounded-sm text-sm font-semibold whitespace-nowrap text-fg-muted underline decoration-line underline-offset-4 outline-none hover:text-fg focus-visible:text-fg disabled:opacity-40">
          {copy.progress.presets.clear}
        </button>
      </div>
      <ul role="group" aria-label={copy.progress.models} className="flex min-h-0 flex-col overflow-y-auto px-1.5 pb-1.5" onPointerLeave={() => onFocus(undefined)}>
        {models.map((m) => (
          <ModelRow key={m.name} label={m.label} org={m.org} large={large} colour={m.name in slots ? colour(slots[m.name]) : undefined}
            onToggle={() => onToggle(m.name)} onFocus={() => onFocus(m.name)} />
        ))}
      </ul>
    </>
  );
}
