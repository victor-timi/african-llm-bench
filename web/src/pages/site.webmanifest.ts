import type { APIRoute } from "astro";
import { share } from "@/copy/share";

const base = import.meta.env.BASE_URL;

/** The install and home-screen manifest: the site's name and its PNG icons. */
export const GET: APIRoute = () =>
  new Response(JSON.stringify({
    name: share.site,
    short_name: share.site,
    start_url: base,
    display: "browser",
    background_color: "#ffffff",
    theme_color: "#f4f5f0",
    icons: [192, 512].map((size) => ({ src: `${base}icon-${size}.png`, sizes: `${size}x${size}`, type: "image/png" })),
  }), { headers: { "content-type": "application/manifest+json" } });
