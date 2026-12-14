import { existsSync } from "node:fs";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const building = process.argv.includes("build");
const realData = existsSync(new URL("./src/data/leaderboard.json", import.meta.url));
if (building && !realData && process.env.ALLOW_PREVIEW !== "1") {
  throw new Error("No real results in src/data/leaderboard.json. Run `albench site-data` after a run; preview data is never published.");
}

if (building && !process.env.SITE_URL) {
  throw new Error("SITE_URL is not set. Set it to the published origin (for example https://bench.example.org) so canonical links, share images and the sitemap point at the live site.");
}

export default defineConfig({
  site: process.env.SITE_URL,
  base: process.env.SITE_BASE ?? "/",
  integrations: [react()],
  devToolbar: { enabled: false },
  markdown: { shikiConfig: { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false } },
  vite: { plugins: [tailwindcss()] },
});
