import { useMemo } from "react";
import { copy } from "@/copy/en";
import { goToSection } from "@/components/contents/goToSection";
import { useActiveSection } from "@/components/contents/useActiveSection";

interface Heading { depth: number; slug: string; text: string }

/** The page's headings with a marker beside the one being read. */
export function DocsToc({ headings }: { headings: Heading[] }) {
  const shown = headings.filter((h) => h.depth === 2 || h.depth === 3);
  const ids = useMemo(() => shown.map((h) => h.slug), [headings]);
  const active = useActiveSection(ids);
  if (!shown.length) return null;
  return (
    <nav aria-label={copy.docs.onThisPage} className="flex flex-col gap-3">
      <p className="eyebrow text-fg-faint">{copy.docs.onThisPage}</p>
      <ul className="flex flex-col">
        {shown.map((h) => {
          const on = active === h.slug;
          return (
            <li key={h.slug}>
              <a href={`#${h.slug}`} onClick={(e) => goToSection(e, h.slug)} aria-current={on ? "location" : undefined}
                className={`block border-l-2 py-1.5 text-sm fx ${h.depth === 3 ? "pl-7" : "pl-4"} ${
                  on ? "border-accent font-semibold text-fg" : "border-line text-fg-muted hover:border-fg-faint hover:text-fg"}`}>
                {h.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
