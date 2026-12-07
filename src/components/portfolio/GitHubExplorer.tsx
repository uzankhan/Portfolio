import { useEffect, useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, GitFork, RefreshCw, Search, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  availableLanguages,
  fetchGitHubSnapshot,
  filterAndSortRepositories,
  type GitHubSnapshot,
} from "@/lib/github-api";

export function GitHubExplorer() {
  const [snapshot, setSnapshot] = useState<GitHubSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("all");
  const [sort, setSort] = useState<"updated" | "stars" | "name">("updated");

  const load = (force = false) => {
    setLoading(true);
    setError("");
    void fetchGitHubSnapshot(force)
      .then((result) => setSnapshot(result))
      .catch((cause: unknown) =>
        setError(cause instanceof Error ? cause.message : "GitHub data is unavailable."),
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const languages = useMemo(() => availableLanguages(snapshot?.repositories ?? []), [snapshot]);
  const rows = useMemo(
    () => filterAndSortRepositories(snapshot?.repositories ?? [], query, language, sort),
    [snapshot, query, language, sort],
  );
  const totalStars =
    snapshot?.repositories.reduce((sum, repo) => sum + repo.stargazers_count, 0) ?? 0;

  return (
    <section className="content-section content-section--alternate" id="github">
      <div className="section-shell">
        <div className="section-heading">
          <div>
            <span className="section-kicker">06 / Open source</span>
            <h2 className="section-title">GitHub, live.</h2>
          </div>
          <p className="section-lede">
            Public profile and repository details from GitHub’s official API, with saved data shown
            when the service is unavailable.
          </p>
        </div>

        <div className="github-metrics" aria-label="Public GitHub profile statistics">
          <div className="github-metric">
            <strong>{snapshot ? snapshot.profile.public_repos : "—"}</strong>
            <span>Public repositories</span>
          </div>
          <div className="github-metric">
            <strong>{snapshot ? totalStars : "—"}</strong>
            <span>Repository stars</span>
          </div>
          <div className="github-metric">
            <strong>{snapshot ? snapshot.profile.followers : "—"}</strong>
            <span>Followers</span>
          </div>
          <div className="github-metric">
            <strong>{snapshot ? snapshot.profile.following : "—"}</strong>
            <span>Following</span>
          </div>
        </div>

        <div className="github-status">
          <span>{snapshot?.message ?? (loading ? "Loading public profile…" : error)}</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            onClick={() => load(true)}
            aria-label="Refresh GitHub data"
          >
            <RefreshCw aria-hidden="true" /> Refresh
          </Button>
        </div>

        <div className="repo-controls">
          <label className="sr-only" htmlFor="repo-search">
            Search repositories
          </label>
          <div className="repo-search-wrap">
            <Search aria-hidden="true" />
            <input
              id="repo-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search repositories"
            />
          </div>
          <label className="sr-only" htmlFor="repo-language">
            Filter by language
          </label>
          <select
            id="repo-language"
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
          >
            <option value="all">All languages</option>
            {languages.map((item) => (
              <option value={item} key={item}>
                {item}
              </option>
            ))}
            {snapshot?.repositories.some((repo) => !repo.language) && (
              <option value="other">Other / not listed</option>
            )}
          </select>
          <label className="sr-only" htmlFor="repo-sort">
            Sort repositories
          </label>
          <select
            id="repo-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value as typeof sort)}
          >
            <option value="updated">Recently updated</option>
            <option value="stars">Most stars</option>
            <option value="name">Alphabetical</option>
          </select>
        </div>

        {loading && !snapshot && (
          <div aria-label="Loading repositories">
            {[0, 1, 2].map((item) => (
              <div className="repo-loading" key={item} />
            ))}
          </div>
        )}
        {error && !snapshot && (
          <div className="repo-error" role="alert">
            {error}{" "}
            <button type="button" className="text-action" onClick={() => load(true)}>
              Try again
            </button>
          </div>
        )}
        {!loading && snapshot && rows.length === 0 && (
          <p className="empty-state">No repositories match that search.</p>
        )}
        {snapshot && rows.length > 0 && (
          <ul className="repo-list">
            {rows.map((repo) => (
              <li className="repo-row" key={repo.id}>
                <div>
                  <div className="repo-name-line">
                    <a href={repo.html_url} target="_blank" rel="noreferrer">
                      {repo.name}
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  </div>
                  <p>
                    {repo.description ||
                      "No description provided in the public repository metadata."}
                  </p>
                  <div className="repo-meta">
                    {repo.language && <span>{repo.language}</span>}
                    <span>
                      <Star aria-hidden="true" /> {repo.stargazers_count}
                    </span>
                    <span>
                      <GitFork aria-hidden="true" /> {repo.forks_count}
                    </span>
                    <span>
                      Updated{" "}
                      {new Date(repo.updated_at).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                    {repo.license?.spdx_id && <span>{repo.license.spdx_id}</span>}
                    {repo.topics.slice(0, 3).map((topic) => (
                      <span className="repo-topic" key={topic}>
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="repo-action">
                  {repo.homepage && (
                    <a href={repo.homepage} target="_blank" rel="noreferrer">
                      Live site <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className="button-row" style={{ justifyContent: "flex-end", marginTop: 22 }}>
          <Button asChild variant="outline">
            <a href="https://github.com/uzankhan?tab=repositories" target="_blank" rel="noreferrer">
              All repositories <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
