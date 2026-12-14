import type { APIRoute } from "astro";
import { absolute } from "@/lib/share/url";

/** Lets every crawler in and points it at the sitemap. */
export const GET: APIRoute = ({ site, url }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${absolute(site ?? url.origin, "sitemap.xml")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
