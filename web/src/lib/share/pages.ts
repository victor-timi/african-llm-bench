import { copy } from "@/copy/en";
import { share } from "@/copy/share";
import { docHref, docsInOrder } from "@/components/docs/docsNav";
import { loadHistory, loadLeaderboard } from "@/lib/data";
import { loadTokenTax } from "@/lib/tokenTax";
import type { ShareCard } from "@/lib/share/card";
import { taxCards } from "@/lib/share/taxCards";
import { textCards } from "@/lib/share/textCards";

let cached: Promise<ShareCard[]> | null = null;

async function build(): Promise<ShareCard[]> {
  const docs = (await docsInOrder()).map((d) => ({
    slug: `docs-${d.id}`,
    path: docHref("", d.id),
    eyebrow: [share.docs, copy.docs.groups[d.data.group]],
    headline: d.data.title,
    caption: d.data.lead,
  }));
  return [...textCards(loadLeaderboard(), loadHistory()), ...taxCards(loadTokenTax()), ...docs];
}

/** Every published page with its share card: the Text and Token tax views and every docs page. Feeds the page meta, the sitemap and the card images. */
export function sitePages(): Promise<ShareCard[]> {
  cached ??= build();
  return cached;
}

/** The share card for a path under the site base, if the page has one. */
export async function pageFor(path: string): Promise<ShareCard | undefined> {
  const clean = path.replace(/^\/+/, "").replace(/index\.html$/, "");
  const withSlash = clean && !clean.endsWith("/") ? `${clean}/` : clean;
  return (await sitePages()).find((p) => p.path === withSlash);
}
