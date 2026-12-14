/** One page's share card and search text: where it lives, the headline figure it leads with and the line under it. */
export interface ShareCard {
  /** File name of the card image, under og/. */
  slug: string;
  /** The page's path under the site base, "" for the home page. */
  path: string;
  /** The section and view shown above the headline, for example Token tax and Examples. */
  eyebrow: string[];
  headline: string;
  caption: string;
}

/** The page's search description: the card's headline and the line under it. */
export const describe = (c: ShareCard) => `${c.headline}. ${c.caption}`;

/** A ratio on a card, to one decimal as people say it aloud ("2.8×"). */
export const times = (v: number) => v.toFixed(1);
