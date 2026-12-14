import { useCallback, useId, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import { Caret } from "@/components/ui/Caret";
import { SelectPanel } from "@/components/ui/SelectPanel";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { useIsPhone } from "@/components/ui/useIsPhone";
import { useListKeys } from "@/components/ui/useListKeys";

interface Props<T extends string> {
  label: string;
  value: T;
  options: { key: T; label: string }[];
  onChange: (key: T) => void;
}

/** The site's dropdown: a pill trigger with a caret tile that opens a listbox panel, or a bottom sheet on phones. Never narrower than its longest option or shorter than 40px. */
export function Select<T extends string>({ label, value, options, onChange }: Props<T>) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const current = options.find((o) => o.key === value) ?? options[0];

  const show = () => { setActive(Math.max(options.findIndex((o) => o.key === value), 0)); setOpen(true); };
  const close = useCallback(() => { setOpen(false); trigger.current?.focus({ preventScroll: true }); }, []);
  const choose = (i: number) => { const o = options[i]; if (o) onChange(o.key); close(); };
  const phone = useIsPhone();
  const onKey = useListKeys({ labels: options.map((o) => o.label), active, setActive, choose, close });
  const list = { id, label, options, value, active, setActive, choose, onKey, close };

  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-label={`${label}, ${current?.label ?? ""}`}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); show(); } }}
        className="fx group grid h-10 flex-none grid-cols-[1fr_auto] items-center gap-4 rounded-full bg-raised py-1 pr-2 pl-4 text-left text-sm font-medium text-fg hover:bg-raised-2 focus-visible:-outline-offset-2 aria-expanded:bg-surface">
        {/* Every option sits invisibly in the label's cell, so the trigger is as wide as the longest one and never shifts. */}
        <span className="grid">
          <span className="col-start-1 row-start-1">{current?.label}</span>
          {options.map((o) => <span key={o.key} aria-hidden="true" className="invisible col-start-1 row-start-1 h-0 overflow-hidden">{o.label}</span>)}
        </span>
        <Caret open={open} />
      </button>
      <AnimatePresence>
        {open ? (phone ? <SelectSheet key="sheet" {...list} /> : <SelectPanel key="panel" {...list} trigger={trigger} />) : null}
      </AnimatePresence>
    </>
  );
}
