import { copy } from "@/copy/en";

export interface QuickPick { key: string; label: string; icon: string; names: string[] }

/** The quick picks for the progress chart, from models in rank order: top five, open models, and the best-value line. */
export function quickPicks(models: { name: string; open: boolean }[], valueNames: string[]): QuickPick[] {
  return [
    { key: "top", label: copy.progress.presets.top, icon: "M8 2.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8L8 11.1l-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z", names: models.slice(0, 5).map((m) => m.name) },
    { key: "open", label: copy.progress.presets.open, icon: "M5 7V5a3 3 0 015.6-1.5M4 7h8v6H4z", names: models.filter((m) => m.open).slice(0, 8).map((m) => m.name) },
    { key: "value", label: copy.progress.presets.value, icon: "M8 2.5v11M5 13.5h6M3 4.5h10M3 4.5L1.5 8.5a1.6 1.6 0 003 0zM13 4.5l-1.5 4a1.6 1.6 0 003 0z", names: valueNames },
  ];
}

/** Whether the picked set is exactly these names. */
export const sameNames = (names: string[], slots: Record<string, number>) =>
  names.length === Object.keys(slots).length && names.every((n) => n in slots);
