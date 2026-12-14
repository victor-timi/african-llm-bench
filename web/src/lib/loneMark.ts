const MARK = /^\s*\p{M}+\s*$/u;

/** A token that is only a tone mark or accent, split off the letter it belongs to. */
export const isLoneMark = (p: string) => MARK.test(p);

/** How many of a language's tokens, over every sampled sentence, are a lone mark. */
export function loneMarkShare(pieces: string[][] | undefined): { marks: number; total: number } {
  const flat = pieces?.flat() ?? [];
  return { marks: flat.filter(isLoneMark).length, total: flat.length };
}
