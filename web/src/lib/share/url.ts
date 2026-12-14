const drawn = import.meta.glob<string>("/src/assets/og/*.png", { eager: true, query: "?url", import: "default" });

/** A page or file path under the site base as a full URL on the site's origin. */
export const absolute = (origin: URL | string, path: string) => new URL(`${import.meta.env.BASE_URL}${path}`, origin).href;

/** The built URL of a card image, or nothing when `make og` has not drawn that card yet. */
export const cardImage = (slug: string): string | null => drawn[`/src/assets/og/${slug}.png`] ?? null;
