import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollLock } from "@/components/ui/useScrollLock";

interface Props {
  open: boolean;
  onClose: () => void;
  icon: ReactNode;
  eyebrow: string;
  title: string;
  lead?: ReactNode;
  closeLabel: string;
  children: ReactNode;
}

/** A modal over the page: centred on wide screens, a bottom sheet on phones; Escape, outside click and the close button all dismiss it. */
export function Sheet({ open, onClose, icon, eyebrow, title, lead, closeLabel, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const [more, setMore] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  /** Whether content sits below the fold (the fade shows while there is more) and whether it has scrolled under the header (the header lifts with a shadow). */
  const measure = () => { const el = body.current; if (el) { setMore(el.scrollHeight - el.scrollTop - el.clientHeight > 2); setScrolled(el.scrollTop > 2); } };
  useEffect(() => {
    const el = body.current;
    if (!shown || !el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    return () => observer.disconnect();
  }, [shown]);
  const id = useId();
  useScrollLock(open);
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) { setShown(true); dialog.showModal(); }
    if (!open && dialog.open) dialog.close();
    if (open) return;
    const t = setTimeout(() => setShown(false), 320);
    return () => clearTimeout(t);
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-labelledby={id}
      className="sheet m-auto max-h-[90vh] outline-none w-[min(64rem,calc(100vw-2rem))] max-w-none overflow-hidden rounded-[28px] bg-page p-0 text-fg shadow-[var(--shadow-float)] max-sm:mb-0 max-sm:w-full max-sm:rounded-b-none">
      {shown ? (
        <div className="flex max-h-[90vh] flex-col">
          <header className={`relative z-10 flex flex-col gap-4 bg-surface p-5 pb-2 transition-shadow duration-(--dur-base) ease-out-soft sm:p-6 sm:pb-2 ${scrolled ? "shadow-[0_12px_18px_-12px_var(--color-edge)]" : ""}`}>
            <div className="flex items-center gap-4">
              {icon}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="eyebrow">{eyebrow}</p>
                <h2 id={id} className="display-2 text-4xl">{title}</h2>
              </div>
              <IconButton icon="close" label={closeLabel} onClick={onClose} />
            </div>
            {lead}
          </header>
          <div className="relative flex min-h-0 flex-col">
            <div ref={body} onScroll={measure} className="no-scrollbar flex min-w-0 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-6 [&>*]:min-w-0 [&>*]:flex-none">{children}</div>
            <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-page to-transparent transition-opacity duration-(--dur-base) ${more ? "opacity-100" : "opacity-0"}`} />
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
