import { createPortal } from "react-dom";
import { motion, type PanInfo } from "motion/react";
import { SelectOptions, type OptionListProps } from "@/components/ui/SelectOptions";
import { useScrollLock } from "@/components/ui/useScrollLock";
import { IconButton } from "@/components/charts/IconButton";
import { copy } from "@/copy/en";

export interface ListProps extends OptionListProps {
  close: () => void;
}

const ease = [0.2, 0.7, 0.2, 1] as const;

/** The open list on phones: a picker sheet rising over a scrim, with a handle and a titled header band; swipe down, a scrim tap, Escape or a pick closes it. */
export function SelectSheet({ close, ...list }: ListProps) {
  useScrollLock(true);
  const onDragEnd = (_: unknown, info: PanInfo) => { if (info.offset.y > 80 || info.velocity.y > 500) close(); };
  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <motion.div className="absolute inset-0 bg-(--color-scrim) backdrop-blur-sm" onClick={close} aria-hidden="true"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }} />
      <motion.div role="dialog" aria-modal="true" aria-label={list.label}
        className="relative flex max-h-[80vh] flex-col rounded-t-[26px] bg-surface pb-[env(safe-area-inset-bottom)] shadow-[var(--shadow-float)]"
        initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.32, ease }}
        drag="y" dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }} onDragEnd={onDragEnd}>
        <span className="sheet-grip" aria-hidden="true" />
        <header className="flex flex-none items-center gap-3 px-5 pt-4 pb-3">
          <span className="min-w-0 flex-1 text-lg leading-tight font-semibold text-fg">{list.label}</span>
          <IconButton icon="close" label={copy.compare.close} onClick={close} />
        </header>
        <div className="flex min-h-0 flex-col px-4 pb-5"><SelectOptions {...list} ready large /></div>
      </motion.div>
    </div>,
    document.body,
  );
}
