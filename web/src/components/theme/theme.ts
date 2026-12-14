type Pref = "system" | "light" | "dark";

const query = () => matchMedia("(prefers-color-scheme: dark)");
const resolve = (pref: Pref) => (pref === "dark" || (pref === "system" && query().matches) ? "dark" : "light");

function apply(pref: Pref): void {
  const root = document.documentElement;
  root.dataset.theme = resolve(pref);
  root.dataset.themePref = pref;
  for (const b of document.querySelectorAll<HTMLButtonElement>("[data-theme-choice]")) {
    b.setAttribute("aria-pressed", String(b.dataset.themeChoice === pref));
  }
}

/** Saves the choice and swaps the theme with a circle growing from the switch; instant under reduced motion. */
function choose(pref: Pref, from: HTMLElement): void {
  try { localStorage.setItem("theme", pref); } catch { /* private mode keeps the choice for this page only */ }
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !document.startViewTransition || resolve(pref) === root.dataset.theme) return apply(pref);
  const box = from.getBoundingClientRect();
  root.style.setProperty("--swap-x", `${box.left + box.width / 2}px`);
  root.style.setProperty("--swap-y", `${box.top + box.height / 2}px`);
  root.classList.add("theme-swap");
  const t = document.startViewTransition(() => apply(pref));
  t.finished.finally(() => root.classList.remove("theme-swap"));
}

let outside: AbortController | null = null;

/** The phone switch: tapping the current theme opens the stack below it; tapping another picks it and closes; outside tap or Escape closes. */
function bindMenu(): void {
  outside?.abort();
  outside = new AbortController();
  const menu = document.querySelector<HTMLElement>("[data-theme-menu]");
  if (!menu) return;
  const setOpen = (open: boolean) => menu.toggleAttribute("data-open", open);
  for (const b of menu.querySelectorAll<HTMLButtonElement>("[data-theme-stack-item]")) {
    b.setAttribute("aria-haspopup", "true");
    b.onclick = () => {
      const current = b.getAttribute("aria-pressed") === "true";
      if (current) return setOpen(!menu.hasAttribute("data-open"));
      setOpen(false);
      choose(b.dataset.themeChoice as Pref, b);
    };
  }
  document.addEventListener("pointerdown", (e) => { if (!menu.contains(e.target as Node)) setOpen(false); }, { signal: outside.signal });
  menu.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
}

function bind(): void {
  apply((document.documentElement.dataset.themePref as Pref | undefined) ?? "system");
  for (const b of document.querySelectorAll<HTMLButtonElement>(".theme-switch [data-theme-choice]")) {
    b.onclick = () => choose(b.dataset.themeChoice as Pref, b);
  }
  bindMenu();
}

document.addEventListener("astro:page-load", bind);
