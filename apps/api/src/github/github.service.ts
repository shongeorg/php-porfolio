import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Injectable } from "@nestjs/common";
import { CACHE_DIR, GITHUB_CACHE_TTL } from "../config";

export type GithubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  twitter_username: string | null;
  public_repos: number;
  followers: number;
  following: number;
  created_at: string;
};

export type GithubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  topics: string[];
  updated_at: string;
  fork: boolean;
};

export type GithubBundle = {
  user: GithubUser | null;
  repos: GithubRepo[];
  fetchedAt: number;
  stale: boolean;
};

type CachedBundle = {
  fetchedAt: number;
  user: GithubUser | null;
  repos: GithubRepo[];
};

type CacheRead = {
  bundle: CachedBundle;
  stale: boolean;
} | null;

function cachePath(username: string): string {
  const safe = username.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 60) || "unknown";
  return join(CACHE_DIR, `github-${safe}.json`);
}

async function readCache(username: string): Promise<CacheRead> {
  const path = cachePath(username);
  if (!existsSync(path)) return null;
  try {
    const bundle = JSON.parse(await readFile(path, "utf8")) as CachedBundle;
    if (!bundle || typeof bundle.fetchedAt !== "number") return null;
    return { bundle, stale: Date.now() - bundle.fetchedAt > GITHUB_CACHE_TTL };
  } catch {
    return null;
  }
}

async function writeCache(username: string, bundle: CachedBundle): Promise<void> {
  await writeFile(cachePath(username), JSON.stringify(bundle), "utf8");
}

async function githubFetch<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`https://api.github.com${path}`, {
      headers: {
        accept: "application/vnd.github+json",
        "user-agent": "nest-portfolio",
        "x-github-api-version": "2022-11-28",
      },
      signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

@Injectable()
export class GithubService {
  async bundle(username: string): Promise<GithubBundle | null> {
    const clean = username.trim();
    if (!clean) return null;

    const cached = await readCache(clean);
    if (cached && !cached.stale) {
      return {
        user: cached.bundle.user,
        repos: cached.bundle.repos,
        fetchedAt: cached.bundle.fetchedAt,
        stale: false,
      };
    }

    const [user, repos] = await Promise.all([
      githubFetch<GithubUser>(`/users/${encodeURIComponent(clean)}`),
      githubFetch<GithubRepo[]>(`/users/${encodeURIComponent(clean)}/repos?per_page=100&sort=updated`),
    ]);

    if (!user || !repos) {
      if (cached) {
        return {
          user: cached.bundle.user,
          repos: cached.bundle.repos,
          fetchedAt: cached.bundle.fetchedAt,
          stale: true,
        };
      }
      return null;
    }

    const bundle: CachedBundle = {
      fetchedAt: Date.now(),
      user,
      repos: repos.filter((repo) => !repo.fork),
    };
    await writeCache(clean, bundle);
    return { user: bundle.user, repos: bundle.repos, fetchedAt: bundle.fetchedAt, stale: false };
  }
}
