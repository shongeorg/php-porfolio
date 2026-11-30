import type { BunRequest } from "bun";
import { getGithubBundle } from "../github";
import { json, paginateArray, parsePage, splitTags } from "../helpers";
import { getProjectBySlug, listProjects } from "../models/project";
import { settingGet } from "../models/setting";
import type { ProjectRow } from "../types";

type Params = BunRequest<string>;

function serialize(project: ProjectRow): Record<string, unknown> {
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url || null,
    repo_url: project.repo_url || null,
    image: project.image || null,
    tags: splitTags(project.tags),
    featured: project.featured === 1,
    is_active: project.is_active === 1,
    sort_order: project.sort_order,
    created_at: project.created_at,
    updated_at: project.updated_at,
  };
}

export const apiController = {
  projects(req: Params): Response {
    const url = new URL(req.url);
    const { page, perPage } = parsePage(url, 9);
    const search = url.searchParams.get("search")?.trim() ?? "";
    const tag = url.searchParams.get("tag")?.trim() ?? "";
    const result = listProjects({ page, perPage, search, tag, activeOnly: true });
    return json({
      data: result.items.map(serialize),
      meta: {
        page: result.page,
        perPage: result.perPage,
        total: result.total,
        totalPages: result.totalPages,
        hasPrev: result.page > 1,
        hasNext: result.page < result.totalPages,
        filters: { search, tag },
      },
    });
  },

  project(req: Params): Response {
    const project = getProjectBySlug(req.params.slug ?? "");
    if (!project || project.is_active !== 1) {
      return json({ error: "not_found", message: "Проєкт не знайдено." }, 404);
    }
    return json({ data: serialize(project) });
  },

  async github(req: Params): Promise<Response> {
    const url = new URL(req.url);
    const { page, perPage } = parsePage(url, 6);
    const username = settingGet("github_username", "");
    const bundle = await getGithubBundle(username);
    if (!bundle?.user) {
      return json({ error: "github_unavailable", message: "Не вдалося отримати дані GitHub.", username }, 502);
    }
    const repos = paginateArray(bundle.repos, page, perPage);
    return json({
      data: {
        user: bundle.user,
        repos: repos.items.map((repo) => ({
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
      },
      meta: {
        page: repos.page,
        perPage: repos.perPage,
        total: repos.total,
        totalPages: repos.totalPages,
        fetchedAt: new Date(bundle.fetchedAt).toISOString(),
        stale: bundle.stale,
      },
    });
  },

  health(): Response {
    return json({
      status: "ok",
      runtime: `Bun ${Bun.version}`,
      time: new Date().toISOString(),
    });
  },
};
