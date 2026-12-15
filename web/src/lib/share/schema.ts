import { copy } from "@/copy/en";
import { share } from "@/copy/share";
import { GITHUB_REPO } from "@/lib/github";
import { absolute } from "@/lib/share/url";

const HF_DATASET = "https://huggingface.co/datasets/victortimi/african-llm-bench";
const LANGUAGES = ["yo", "ig", "ha", "pcm", "sw", "en"];

/** The author, under the same id their own site uses, so search engines join the two. */
function person() {
  const a = copy.author;
  return { "@type": "Person", "@id": a.personId, name: a.name, url: a.siteUrl, sameAs: [a.githubUrl] };
}

function dataset(origin: URL | string, modified: string) {
  const repo = GITHUB_REPO ? `https://github.com/${GITHUB_REPO}` : undefined;
  const download = (path: string, format: string) => ({ "@type": "DataDownload", encodingFormat: format, contentUrl: absolute(origin, path) });
  return {
    "@type": "Dataset",
    "@id": `${absolute(origin, "")}#dataset`,
    name: share.dataset.name,
    description: share.dataset.description,
    url: absolute(origin, ""),
    keywords: share.dataset.keywords,
    inLanguage: LANGUAGES,
    license: "https://creativecommons.org/licenses/by/4.0/",
    isAccessibleForFree: true,
    creator: { "@id": copy.author.personId },
    dateModified: modified,
    sameAs: [HF_DATASET, ...(repo ? [repo] : [])],
    distribution: [
      download("data/leaderboard.json", "application/json"),
      download("data/token-tax.json", "application/json"),
      download("data/token-tax.csv", "text/csv"),
    ],
  };
}

/** JSON-LD for a page: the site and its author everywhere, the dataset on the pages that present it. */
export function structuredData(origin: URL | string, withDataset: boolean, modified: string): string {
  const site = { "@type": "WebSite", "@id": `${absolute(origin, "")}#website`, name: share.site, url: absolute(origin, ""), inLanguage: "en", publisher: { "@id": copy.author.personId } };
  const graph = [site, person(), ...(withDataset ? [dataset(origin, modified)] : [])];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}
