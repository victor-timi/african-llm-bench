/** Keeps the reader where they are when they switch views: the same spot above the tabs, or the tabs pinned with the new view starting under them. */
const KEY = "albench-keep-tabs";

function pinnedY(): number | null {
  const title = document.querySelector<HTMLElement>("[data-title-bar]");
  const main = title?.parentElement;
  if (!title || !main) return null;
  const gap = parseFloat(getComputedStyle(main).rowGap) || 0;
  const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 0;
  return Math.round(title.getBoundingClientRect().bottom + window.scrollY + gap - nav);
}

function restore(done: boolean) {
  const saved = sessionStorage.getItem(KEY);
  if (saved === null) return;
  const pin = pinnedY();
  const y = Number(saved);
  window.scrollTo({ top: pin !== null && y >= pin ? pin : y, behavior: "instant" });
  if (done) sessionStorage.removeItem(KEY);
}

export function keepTabsOnSwitch() {
  document.addEventListener("click", (e) => {
    if ((e.target as Element | null)?.closest?.("[data-view-tab]")) sessionStorage.setItem(KEY, String(Math.round(window.scrollY)));
  }, true);
  document.addEventListener("astro:after-swap", () => restore(false));
  document.addEventListener("astro:page-load", () => restore(true));
}
