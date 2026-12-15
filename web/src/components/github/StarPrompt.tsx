import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { copy } from "@/copy/en";
import { formatStars, repoStars, repoUrl } from "@/lib/github";
import { GithubMark } from "@/components/github/GithubMark";
import { StarArt } from "@/components/github/StarArt";
import { hiddenThisSession, hideForSession, mayShow, snooze } from "@/components/github/starSnooze";
import { TRAY_EVENT } from "@/components/leaderboard/CompareTray";

/** Local development shows the card soon after every load, ignoring the click-through snooze, so the design can be checked. */
const PREVIEW = import.meta.env.DEV;
const AFTER_MS = PREVIEW ? 2_000 : 60_000;
const AFTER_CLICKS = 3;

/** A corner card asking for a star after real use (a few clicks or a minute), never on arrival. Closing it hides it for the browser session; going to GitHub also hides it for longer each time, a week after the seventh time. */
export function StarPrompt({ repo, stars: built }: { repo: string; stars: number | null }) {
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(built);

  useEffect(() => {
    if (hiddenThisSession() || (!PREVIEW && !mayShow())) return;
    let clicks = 0;
    let trayOpen = false;
    const onTray = (e: Event) => { trayOpen = (e as CustomEvent<boolean>).detail; if (trayOpen) setOpen(false); };
    const onClick = () => { clicks += 1; if (clicks >= AFTER_CLICKS) show(); };
    const timer = window.setTimeout(() => show(), AFTER_MS);
    const cleanup = () => { window.clearTimeout(timer); document.removeEventListener("click", onClick); };
    const show = () => { if (trayOpen) return; setOpen(true); cleanup(); };
    document.addEventListener("click", onClick);
    window.addEventListener(TRAY_EVENT, onTray);
    return () => { cleanup(); window.removeEventListener(TRAY_EVENT, onTray); };
  }, []);

  useEffect(() => { if (open) repoStars(repo).then((n) => { if (n !== null) setStars(n); }); }, [open, repo]);

  const close = () => { hideForSession(); setOpen(false); };
  const starred = () => { if (!PREVIEW) snooze(); close(); };

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside aria-label={copy.star.title} className="fixed right-5 bottom-5 z-40 w-[23rem] max-w-[calc(100vw-2.5rem)]"
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} transition={{ duration: 0.4, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="sheet-card sheet-note flex flex-col gap-4 p-5 max-sm:flex-row max-sm:items-center max-sm:gap-3 max-sm:p-3">
            <span className="max-sm:hidden"><StarArt /></span>
            <div className="flex items-start justify-between gap-3 max-sm:contents">
              <span className="grid size-10 flex-none place-items-center rounded-full max-sm:order-1 bg-white/10 text-[#f1f5ea]"><GithubMark className="size-5" /></span>
              <button type="button" onClick={close} aria-label={copy.star.close}
                className="fx relative z-1 grid size-8 flex-none place-items-center rounded-full max-sm:order-3 bg-white/8 text-[#f1f5ea]/80 outline-none hover:bg-white/15 hover:text-[#f1f5ea] focus-visible:bg-white/15">
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" /></svg>
              </button>
            </div>
            <div className="flex flex-col gap-1 pr-6 max-sm:hidden">
              <p className="title text-[#f1f5ea]">{copy.star.title}</p>
              <p className="text-sm text-[#f1f5ea]/75">{copy.star.body}</p>
            </div>
            <a href={repoUrl(repo)} target="_blank" rel="noopener" onClick={starred}
              className="fx flex h-11 items-center justify-center gap-2 rounded-full max-sm:order-2 max-sm:flex-1 bg-[#d4f36a] px-4 text-sm font-semibold text-[#11281d] outline-none hover:bg-[#e3fa94] focus-visible:bg-[#e3fa94]">
              <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true"><path d="M8 2.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8L8 11.1l-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" /></svg>
              {copy.star.cta}
              {stars !== null ? <span className="rounded-full bg-[#11281d]/12 px-2 font-mono">{formatStars(stars)}</span> : null}
            </a>
          </div>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
