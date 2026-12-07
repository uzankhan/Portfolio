export interface GitHubProfile {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  followers: number;
  following: number;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  html_url: string;
  homepage: string | null;
  default_branch: string;
  languages_url: string;
  license: { name: string; spdx_id: string | null } | null;
}

export interface GitHubSnapshot {
  profile: GitHubProfile;
  repositories: GitHubRepository[];
  fetchedAt: number;
  stale: boolean;
  message: string;
}

const API_ROOT = "https://api.github.com";
const CACHE_KEY = "uzan-portfolio:github-snapshot:v1";
const CACHE_TTL = 15 * 60 * 1000;

function readCache(): GitHubSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !("profile" in parsed) ||
      !("repositories" in parsed) ||
      !("fetchedAt" in parsed) ||
      !Array.isArray(parsed.repositories)
    )
      return null;
    return parsed as GitHubSnapshot;
  } catch {
    return null;
  }
}

function storeCache(snapshot: GitHubSnapshot) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    // The live response remains usable when browser storage is unavailable.
  }
}

function nextPage(linkHeader: string | null): string | null {
  if (!linkHeader) return null;
  const next = linkHeader
    .split(",")
    .map((part) => part.trim())
    .find((part) => part.endsWith('rel="next"'));
  const match = next?.match(/<([^>]+)>/);
  if (!match?.[1]) return null;
  try {
    const url = new URL(match[1]);
    return url.origin === API_ROOT ? url.toString() : null;
  } catch {
    return null;
  }
}

async function requestJson<T>(url: string): Promise<{ data: T; response: Response }> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) {
    if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") {
      throw new Error("GitHub’s public request limit was reached. Please try again later.");
    }
    throw new Error("GitHub public data is temporarily unavailable.");
  }
  return { data: (await response.json()) as T, response };
}

export async function fetchGitHubSnapshot(forceRefresh = false): Promise<GitHubSnapshot> {
  const cached = readCache();
  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
    return { ...cached, stale: false, message: "Recently refreshed public GitHub data." };
  }

  try {
    const [{ data: profile }, firstRepositories] = await Promise.all([
      requestJson<GitHubProfile>(`${API_ROOT}/users/uzankhan`),
      requestJson<GitHubRepository[]>(`${API_ROOT}/users/uzankhan/repos?per_page=100&sort=updated`),
    ]);
    const repositories = [...firstRepositories.data];
    let url = nextPage(firstRepositories.response.headers.get("link"));
    while (url) {
      const page = await requestJson<GitHubRepository[]>(url);
      repositories.push(...page.data);
      url = nextPage(page.response.headers.get("link"));
    }
    const snapshot: GitHubSnapshot = {
      profile,
      repositories,
      fetchedAt: Date.now(),
      stale: false,
      message: "Live public GitHub data.",
    };
    storeCache(snapshot);
    return snapshot;
  } catch (error) {
    if (cached) {
      return {
        ...cached,
        stale: true,
        message:
          error instanceof Error
            ? `${error.message} Showing saved data, which may be out of date.`
            : "GitHub is unavailable. Showing saved data, which may be out of date.",
      };
    }
    throw error;
  }
}

export function availableLanguages(repositories: GitHubRepository[]): string[] {
  return Array.from(
    new Set(
      repositories.map((repo) => repo.language).filter((value): value is string => Boolean(value)),
    ),
  ).sort((a, b) => a.localeCompare(b));
}

export function filterAndSortRepositories(
  repositories: GitHubRepository[],
  query: string,
  language: string,
  sort: "updated" | "stars" | "name",
): GitHubRepository[] {
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = repositories.filter((repo) => {
    const matchesLanguage =
      language === "all" || (language === "other" ? !repo.language : repo.language === language);
    const searchText = [repo.name, repo.description ?? "", repo.language ?? "", ...repo.topics]
      .join(" ")
      .toLowerCase();
    return matchesLanguage && (!normalizedQuery || searchText.includes(normalizedQuery));
  });
  return filtered.sort((a, b) => {
    if (sort === "stars")
      return b.stargazers_count - a.stargazers_count || a.name.localeCompare(b.name);
    if (sort === "name") return a.name.localeCompare(b.name);
    return Date.parse(b.updated_at) - Date.parse(a.updated_at);
  });
}
