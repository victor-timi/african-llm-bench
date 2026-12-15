import type { APIRoute } from "astro";
import { sitePages } from "@/lib/share/pages";
import { absolute } from "@/lib/share/url";
import { loadLeaderboard } from "@/lib/data";

/** Every published page, for search engines; robots.txt points here. */
export const GET: APIRoute = async ({ site, url }) => {
  const origin = site ?? url.origin;
  const date = loadLeaderboard()?.run_date;
  const lastmod = date ? `<lastmod>${date}</lastmod>` : "";
  const urls = (await sitePages()).map((p) => `  <url><loc>${absolute(origin, p.path)}</loc>${lastmod}</url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } });
};
