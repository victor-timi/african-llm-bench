// Draws every page's 1200x630 share card into src/assets/og/ from the running dev server; the build hashes and publishes them.
// Uses an installed Chrome or Chromium on the command line, so the site gains no dependency.
// Run with `make og` after `albench site-data` and `albench token-tax`, with the dev server up (devup albench).
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const origin = process.env.OG_ORIGIN ?? "http://localhost:3014";
const out = join(process.cwd(), "src", "assets", "og");
const candidates = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].filter(Boolean);
const chrome = candidates.find((c) => existsSync(c));
if (!chrome) throw new Error("No Chrome or Chromium found. Set CHROME to its executable.");

const list = await fetch(`${origin}/og/cards.json`).catch(() => null);
if (!list?.ok) throw new Error(`The dev server at ${origin} did not answer. Start it with \`devup albench\`, then run make og again.`);
const slugs = await list.json();
mkdirSync(out, { recursive: true });

for (const slug of slugs) {
  const file = join(out, `${slug}.png`);
  execFileSync(chrome, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=6000", "--force-color-profile=srgb",
    `--screenshot=${file}`, `${origin}/og/${slug}/`,
  ], { stdio: "ignore" });
  console.log(`${slug}.png  ${Math.round(statSync(file).size / 1024)} KB`);
}
console.log(`${slugs.length} cards in src/assets/og/`);
