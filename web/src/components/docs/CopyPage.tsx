import { useState } from "react";
import { copy } from "@/copy/en";

/** Copies the page's Markdown source, for pasting into notes or an AI chat. */
export function CopyPage({ markdown }: { markdown: string }) {
  const [done, setDone] = useState(false);
  const onCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  };
  return (
    <button type="button" onClick={onCopy} aria-label={copy.docs.copyPage}
      className="fx inline-flex h-10 items-center gap-2 rounded-full bg-raised px-4 text-sm font-semibold text-fg hover:bg-raised-2 hover:text-accent">
      <svg key={String(done)} className="fade-in size-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={done ? "M3.5 8.5l3 3 6-6.5" : "M5.5 5.5h7v8h-7zM3.5 10.5v-8h7"} />
      </svg>
      {copy.docs.copyPage}
    </button>
  );
}
