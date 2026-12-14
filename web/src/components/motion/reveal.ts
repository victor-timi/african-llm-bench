import { animate, inView, scroll } from "motion";

let cleanups: (() => void)[] = [];

/** Marks the header once the page has scrolled, so its floating islands gain their shadow. */
function trackHeader(): () => void {
  const header = document.querySelector<HTMLElement>("[data-islands]");
  if (!header) return () => {};
  const mark = () => header.toggleAttribute("data-scrolled", window.scrollY > 8);
  mark();
  window.addEventListener("scroll", mark, { passive: true });
  return () => window.removeEventListener("scroll", mark);
}

/** Reveals [data-reveal] blocks once as they enter the screen, and ties the progress line and hero pattern to scroll. */
function start(): void {
  cleanups.push(trackHeader());
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-in)")) {
    if (reduce) { el.classList.add("is-in"); continue; }
    cleanups.push(inView(el, () => { el.classList.add("is-in"); }, { margin: "0px 0px -8% 0px" }));
  }
  if (reduce) return;
  const bar = document.querySelector<HTMLElement>("[data-scroll-progress]");
  if (bar) cleanups.push(scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" })));
  const drift = document.querySelector<HTMLElement>("[data-drift]");
  if (drift) {
    cleanups.push(scroll((_, info) => {
      const t = Math.min(info.y.current / 900, 1);
      drift.style.transform = `translateY(${t * 140}px)`;
      drift.style.opacity = String(1 - t * 0.7);
    }));
  }
}

function stop(): void {
  for (const c of cleanups) c();
  cleanups = [];
}

document.addEventListener("astro:page-load", start);
document.addEventListener("astro:before-swap", stop);
