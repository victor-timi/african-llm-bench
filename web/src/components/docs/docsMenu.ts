const phone = () => window.matchMedia("(max-width: 767px)").matches;

/** Closes the docs menu on a tap outside or on the scrim, Escape or a swipe down; locks page scroll while it is a sheet; returns focus to its summary. */
export function bindDocsMenu(): void {
  const menu = document.querySelector<HTMLDetailsElement>("[data-docs-menu]");
  if (!menu || menu.dataset.bound) return;
  menu.dataset.bound = "1";
  const summary = menu.querySelector("summary");
  const sheet = menu.querySelector<HTMLElement>("[data-sheet]");
  const close = () => { if (!menu.open) return; menu.open = false; summary?.focus({ preventScroll: true }); };

  menu.addEventListener("toggle", () => { document.documentElement.style.overflow = menu.open && phone() ? "hidden" : ""; });
  menu.querySelector("[data-sheet-scrim]")?.addEventListener("click", close);
  menu.querySelector("[data-sheet-close]")?.addEventListener("click", close);
  const list = sheet?.querySelector<HTMLElement>(".overflow-y-auto");
  const head = sheet?.querySelector<HTMLElement>("[data-sheet-head]");
  list?.addEventListener("scroll", () => head?.classList.toggle("shadow-[0_12px_18px_-12px_var(--color-edge)]", list.scrollTop > 2), { passive: true });
  document.addEventListener("click", (e) => { if (menu.open && !menu.contains(e.target as Node)) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  document.addEventListener("astro:before-swap", () => { document.documentElement.style.overflow = ""; });

  let startY = 0;
  sheet?.addEventListener("touchstart", (e) => { startY = e.touches[0]?.clientY ?? 0; }, { passive: true });
  sheet?.addEventListener("touchend", (e) => {
    const moved = (e.changedTouches[0]?.clientY ?? 0) - startY;
    const list = sheet.querySelector<HTMLElement>(".overflow-y-auto");
    if (phone() && moved > 80 && (list?.scrollTop ?? 0) <= 0) close();
  });
}
