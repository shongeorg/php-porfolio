import type { Hono } from "hono";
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

export function registerPublicRoutes(app: Hono): void {
  app.get("/api/health", (c) => c.json({
    status: "ok",
    runtime: `Bun ${Bun.version}`,
    hono: "4.13",
    time: new Date().toISOString(),
  }));

  app.get("/api/settings", (c) => c.json(settingMap()));

  app.get("/api/stats", (c) => c.json(projectStats()));

  app.get("/api/projects", (c) => {
    const query = parseList(c.req.raw, 9);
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
    return c.json({
      data: result.items.map(serializeProject),
      tags: projectTags(),
      meta: {
        ...pageMeta(result),
        filters: { search: query.search, tag: query.tag, featured: query.featured === "1" },
      },
    });
  });

  app.get("/api/projects/:slug", (c) => {
    const project = getProjectBySlug(c.req.param("slug"));
    if (!project || project.isActive !== 1) {
      return c.json({ error: "not_found", message: "Проєкт не знайдено." }, 404);
    }
    return c.json({
      data: serializeProject(project),
      related: relatedProjects(project).map(serializeProject),
    });
  });

  app.get("/api/github", async (c) => {
    const query = parseList(c.req.raw, 6);
    const username = settingGet("github_username", "");
    const bundle = await getGithubBundle(username);
    if (!bundle?.user) {
      return c.json({ error: "github_unavailable", message: "Не вдалося отримати дані GitHub.", username }, 502);
    }
    const page = Math.min(query.page, Math.max(1, Math.ceil(bundle.repos.length / query.perPage)));
    const start = (page - 1) * query.perPage;
    const repos = bundle.repos.slice(start, start + query.perPage);
    const total = bundle.repos.length;
    const totalPages = Math.max(1, Math.ceil(total / query.perPage));
    return c.json({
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
    });
  });
}
