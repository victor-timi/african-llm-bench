import { getCollection, type CollectionEntry } from "astro:content";

export type DocEntry = CollectionEntry<"docs">;
export const GROUP_ORDER = ["start", "method", "reference"] as const;

/** Every docs page in reading order: by group, then by its order within the group. */
export async function docsInOrder(): Promise<DocEntry[]> {
  const entries = await getCollection("docs");
  return entries.sort(
    (a, b) => GROUP_ORDER.indexOf(a.data.group) - GROUP_ORDER.indexOf(b.data.group) || a.data.order - b.data.order,
  );
}

export const docHref = (base: string, id: string): string => (id === "index" ? `${base}docs/` : `${base}docs/${id}/`);
