import { useEffect, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type PanInfo } from "motion/react";
import { IconButton } from "@/components/charts/IconButton";
import { copy, fill } from "@/copy/en";
import { ModelList } from "@/components/progress/ModelList";
import { Caret } from "@/components/ui/Caret";
import { useIsPhone } from "@/components/ui/useIsPhone";
import { usePanelPosition } from "@/components/ui/usePanelPosition";
import { useScrollLock } from "@/components/ui/useScrollLock";

type ListProps = ComponentProps<typeof ModelList>;
const ease = [0.2, 0.7, 0.2, 1] as const;

function Sheet({ close, list }: { close: () => void; list: ListProps }) {
  useScrollLock(true);
  const onDragEnd = (_: unknown, info: PanInfo) => { if (info.offset.y > 80 || info.velocity.y > 500) close(); };
  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <motion.div className="absolute inset-0 bg-(--color-scrim) backdrop-blur-sm" onClick={close} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
      <motion.div role="dialog" aria-modal="true" aria-label={copy.progress.models} className="relative flex max-h-[80vh] flex-col rounded-t-[26px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-float)]"
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.32, ease }} drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={onDragEnd}>
        <span className="sheet-grip" aria-hidden="true" />
        <header className="flex flex-none items-center gap-3 px-5 pt-4 pb-2">
          <span className="min-w-0 flex-1 text-lg leading-tight font-semibold text-fg">{copy.progress.models}</span>
          <IconButton icon="close" label={copy.compare.close} onClick={close} />
        </header>
        <ModelList {...list} large />
      </motion.div>
    </div>,
    document.body,
  );
}

function Panel({ close, list, trigger }: { close: () => void; list: ListProps; trigger: React.RefObject<HTMLButtonElement | null> }) {
  const panel = useRef<HTMLDivElement>(null);
  const pos = usePanelPosition(trigger, panel, true);
  useEffect(() => {
    const outside = (e: PointerEvent) => { const t = e.target as Node; if (!panel.current?.contains(t) && !trigger.current?.contains(t)) close(); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [close, trigger]);
  return createPortal(
    <motion.div ref={panel} role="dialog" aria-label={copy.progress.models} className="fixed z-50 flex w-[24rem] max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-[18px] bg-surface shadow-[var(--shadow-float)]"
      style={{ left: pos?.left ?? -9999, top: pos?.top ?? 0, maxHeight: Math.max(pos?.maxHeight ?? 0, 420), visibility: pos ? "visible" : "hidden", transformOrigin: pos?.above ? "bottom right" : "top right" }}
      initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.18, ease }}>
      <ModelList {...list} />
    </motion.div>,
    document.body,
  );
}

/** The "Models" trigger with the count picked; opens the models menu as a card, or a sheet on phones. Escape closes it. */
export function ModelMenu(list: ListProps) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const phone = useIsPhone();
  const close = () => { setOpen(false); list.onFocus(undefined); trigger.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  });
  const count = Object.keys(list.slots).length;
  return (
    <>
      <button ref={trigger} type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => (open ? close() : setOpen(true))}
        className="fx group flex h-10 flex-none items-center gap-3 rounded-full bg-raised py-1 pr-2 pl-4 text-sm font-medium text-fg hover:bg-raised-2 aria-expanded:bg-surface">
        {fill(copy.progress.modelsButton, { n: count })}
        <Caret open={open} />
      </button>
      <AnimatePresence>{open ? (phone ? <Sheet key="sheet" close={close} list={list} /> : <Panel key="panel" close={close} list={list} trigger={trigger} />) : null}</AnimatePresence>
    </>
  );
}
