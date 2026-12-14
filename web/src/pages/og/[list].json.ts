import type { APIRoute } from "astro";
import { drawnCards } from "@/lib/share/cards";

/** The slugs `make og` draws, at og/cards.json on the dev server only; a production build has no such file. */
export function getStaticPaths() {
  return import.meta.env.DEV ? [{ params: { list: "cards" } }] : [];
}

export const GET: APIRoute = async () =>
  new Response(JSON.stringify((await drawnCards()).map((c) => c.slug)), { headers: { "content-type": "application/json" } });
