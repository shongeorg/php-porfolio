import { Elysia } from "elysia";
import { getGithubBundle } from "../github";
import { splitTags } from "../helpers";
import { getProjectBySlug, listProjects, projectStats, projectTags, type ProjectListOptions } from "../models/project";
import { settingGet, settingMap } from "../models/setting";
import { listQuery } from "../schemas";
import type { ProjectRow } from "../db/schema";
import { pageMeta, serializeProject } from "./serialize";

function parseList(request: Request, defaultPerPage: number) {
  const url = new URL(request.url);
  return listQuery(defaultPerPage).parse(Object.fromEntries(url.searchParams));
}

function relatedProjects(project: ProjectRow): ProjectRow[] {
  const tag = splitTags(project.tags)[0] ?? "";
  let related = listProjects({ page: 1, perPage: 6, activeOnly: true, tag }).items.filter(
    (item) => item.id !== project.id,
  );
  if (related.length < 3) {
    const latest = listProjects({ page: 1, perPage: 8, activeOnly: true, order: "newest" }).items;
    const seen = new Set(related.map((item) => item.id));
    related = [...related, ...latest.filter((item) => item.id !== project.id && !seen.has(item.id))];
  }
  return related.slice(0, 3);
}

export const publicRoutes = new Elysia({ name: "public-api", prefix: "/api" })
  .get("/health", () => ({
    status: "ok",
    runtime: `Bun ${Bun.version}`,
    elysia: "1.4",
    time: new Date().toISOString(),
  }))
  .get("/settings", () => settingMap())
  .get("/stats", () => projectStats())
  .get("/projects", ({ request }) => {
    const query = parseList(request, 9);
    const options: ProjectListOptions = {
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      tag: query.tag,
      activeOnly: true,
      featuredOnly: query.featured === "1",
      order: query.order,
    };
    const result = listProjects(options);
    return {
      data: result.items.map(serializeProject),
      tags: projectTags(),
      meta: {
        ...pageMeta(result),
        filters: { search: query.search, tag: query.tag, featured: query.featured === "1" },
      },
    };
  })
  .get("/projects/:slug", ({ params, set }) => {
    const project = getProjectBySlug(params.slug);
    if (!project || project.isActive !== 1) {
      set.status = 404;
      return { error: "not_found", message: "Проєкт не знайдено." };
    }
    return { data: serializeProject(project), related: relatedProjects(project).map(serializeProject) };
  })
  .get("/github", async ({ request, set }) => {
    const query = parseList(request, 6);
    const username = settingGet("github_username", "");
    const bundle = await getGithubBundle(username);
    if (!bundle?.user) {
      set.status = 502;
      return { error: "github_unavailable", message: "Не вдалося отримати дані GitHub.", username };
    }
    const page = Math.min(query.page, Math.max(1, Math.ceil(bundle.repos.length / query.perPage)));
    const start = (page - 1) * query.perPage;
    const repos = bundle.repos.slice(start, start + query.perPage);
    const total = bundle.repos.length;
    const totalPages = Math.max(1, Math.ceil(total / query.perPage));
    return {
      data: {
        user: bundle.user,
        repos: repos.map((repo) => ({
          id: repo.id,
          name: repo.name,
          full_name: repo.full_name,
          html_url: repo.html_url,
          description: repo.description,
          language: repo.language,
          stars: repo.stargazers_count,
          forks: repo.forks_count,
          topics: repo.topics,
          updated_at: repo.updated_at,
        })),
        languages: (() => {
          const counts = new Map<string, number>();
          for (const repo of bundle.repos) {
            if (!repo.language) continue;
            counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
          }
          return [...counts.entries()]
            .map(([language, count]) => ({ language, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        })(),
        top: [...bundle.repos]
          .sort((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 3)
          .map((repo) => ({
            name: repo.name,
            html_url: repo.html_url,
            stars: repo.stargazers_count,
          })),
      },
      meta: {
        page,
        perPage: query.perPage,
        total,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
        fetchedAt: new Date(bundle.fetchedAt).toISOString(),
        stale: bundle.stale,
      },
    };
  });
