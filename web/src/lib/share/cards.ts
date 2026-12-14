import { share } from "@/copy/share";
import type { ShareCard } from "@/lib/share/card";
import { sitePages } from "@/lib/share/pages";

/** The fallback card for pages without their own, such as the 404 page. */
export const DEFAULT_CARD: ShareCard = { slug: "default", path: "", eyebrow: [share.domainLabel], ...share.cards.empty };

/** Every card `make og` draws: one per page, and the fallback. Served only by the dev server. */
export async function drawnCards(): Promise<ShareCard[]> {
  return import.meta.env.DEV ? [...(await sitePages()), DEFAULT_CARD] : [];
}
