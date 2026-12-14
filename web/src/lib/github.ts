/** The public repo as "owner/name"; unset keeps every GitHub control out of the live build. Local development shows them against the planned repo. */
export const GITHUB_REPO: string | undefined = import.meta.env.PUBLIC_GITHUB_REPO || (import.meta.env.DEV ? "victor-timi/african-llm-bench" : undefined);

export const repoUrl = (repo: string) => `https://github.com/${repo}`;

/** The repo's issue chooser: report a problem or request a model, with the star button in the repo header. */
export const feedbackUrl = (repo: string) => `${repoUrl(repo)}/issues/new/choose`;

/** The "Request a model" issue form in the repo. */
export const requestModelUrl = (repo: string) => `${repoUrl(repo)}/issues/new?template=request-a-model.yml`;

let cached: Promise<number | null> | undefined;

/** The repo's star count from GitHub's public API, or null when it cannot be read. One request per build or page load. */
export function repoStars(repo: string): Promise<number | null> {
  cached ??= fetch(`https://api.github.com/repos/${repo}`, { headers: { Accept: "application/vnd.github+json" } })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { stargazers_count?: number } | null) => (typeof d?.stargazers_count === "number" ? d.stargazers_count : null))
    .catch(() => null);
  return cached;
}

/** 1234 as "1.2k", small counts as they are. */
export const formatStars = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));
