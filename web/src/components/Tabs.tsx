import { useEffect, useId, useRef } from "react";
import { motion } from "motion/react";
import { IconButton } from "@/components/charts/IconButton";
import { useScrollEdges } from "@/components/contents/useScrollEdges";
import { copy } from "@/copy/en";
import { Select } from "@/components/ui/Select";
import { useIsPhone } from "@/components/ui/useIsPhone";
import { reducedMotion } from "@/lib/motion";

interface Props<T extends string> {
  label: string;
  options: { key: T; label: string }[];
  value: T;
  onChange: (key: T) => void;
  /** "radio" for a filter choice, "tab" for a view switch. */
  kind?: "tab" | "radio";
}

/** A one-row set of text tabs; the accent underline slides between options. It never wraps: it scrolls with chevrons, and on phones a long set becomes the shared select. */
export function Tabs<T extends string>({ label, options, value, onChange, kind = "tab" }: Props<T>) {
  const pill = useId();
  const phone = useIsPhone();
  const track = useRef<HTMLDivElement>(null);
  const edges = useScrollEdges(track);

  useEffect(() => {
    const box = track.current;
    const on = box?.querySelector<HTMLElement>('[aria-selected="true"], [aria-checked="true"]');
    if (box && on) box.scrollTo({ left: on.offsetLeft - box.clientWidth / 2 + on.clientWidth / 2, behavior: reducedMotion() ? "auto" : "smooth" });
  }, [value]);

  if (phone && options.length > 3) return <Select label={label} value={value} options={options} onChange={onChange} />;

  const fade = `linear-gradient(90deg, ${edges.atStart ? "black" : "transparent"}, black 24px, black calc(100% - 24px), ${edges.atEnd ? "black" : "transparent"})`;
  return (
    <div className="flex max-w-full min-w-0 items-center gap-2">
      {edges.overflows ? <IconButton icon="left" label={copy.contents.earlier} disabled={edges.atStart} onClick={() => edges.step(-1)} /> : null}
      <div ref={track} role={kind === "tab" ? "tablist" : "radiogroup"} aria-label={label} style={{ maskImage: fade, WebkitMaskImage: fade }}
        className="flex min-w-0 snap-x snap-mandatory flex-nowrap gap-6 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {options.map((o) => {
          const on = o.key === value;
          return (
            <button key={o.key} type="button" role={kind} aria-selected={kind === "tab" ? on : undefined} aria-checked={kind === "radio" ? on : undefined}
              onClick={() => onChange(o.key)}
              className={`fx relative h-11 flex-none snap-start whitespace-nowrap rounded-sm text-base font-semibold outline-none focus-visible:text-fg focus-visible:underline focus-visible:decoration-2 focus-visible:underline-offset-4 ${on ? "text-fg" : "text-fg-faint hover:text-fg"}`}>
              {on ? <motion.span layoutId={pill} className="absolute inset-x-0 bottom-0 h-[3px] bg-accent-fill" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} /> : null}
              <span className="relative">{o.label}</span>
            </button>
          );
        })}
      </div>
      {edges.overflows ? <IconButton icon="right" label={copy.contents.later} disabled={edges.atEnd} onClick={() => edges.step(1)} /> : null}
    </div>
  );
}
