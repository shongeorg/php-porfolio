import { Controller, Get, Param, Req } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import {
  listQuery,
  type GithubResponse,
  type HealthResponse,
  type ProjectDetailResponse,
  type ProjectListResponse,
  type Stats,
} from "@portfolio/contracts";
import { ApiException, notFound } from "../common/api.exception";
import { splitTags } from "../common/helpers";
import { GithubService } from "../github/github.service";
import { ProjectsService, pageMeta, serializeProject } from "../projects/projects.service";
import { SettingsService } from "../settings/settings.service";
import type { Project as ProjectRow } from "../generated/prisma/client";

@Controller("api")
export class PublicController {
  constructor(
    private readonly projects: ProjectsService,
    private readonly settings: SettingsService,
    private readonly github: GithubService,
  ) {}

  @Get("health")
  health(): HealthResponse {
    return {
      status: "ok",
      runtime: `Node ${process.version}`,
      framework: "NestJS",
      time: new Date().toISOString(),
    };
  }

  @Get("settings")
  async settingsMap(): Promise<Record<string, string>> {
    return this.settings.map();
  }

  @Get("stats")
  async stats(): Promise<Stats> {
    return this.projects.stats();
  }

  @Get("projects")
  async listProjects(@Req() request: FastifyRequest): Promise<ProjectListResponse> {
    const query = listQuery(9).parse(request.query ?? {});
    const result = await this.projects.list({
      page: query.page,
      perPage: query.perPage,
      search: query.search,
      tag: query.tag,
      activeOnly: true,
      featuredOnly: query.featured === "1",
      order: query.order,
    });
    return {
      data: result.items.map(serializeProject),
      tags: await this.projects.tags(),
      meta: {
        ...pageMeta(result),
        filters: { search: query.search, tag: query.tag, featured: query.featured === "1" },
      },
    };
  }

  @Get("projects/:slug")
  async project(@Param("slug") slug: string): Promise<ProjectDetailResponse> {
    const project = await this.projects.getBySlug(slug);
    if (!project || project.isActive !== 1) {
      notFound("Проєкт не знайдено.");
    }
    return {
      data: serializeProject(project as ProjectRow),
      related: (await this.related(project as ProjectRow)).map(serializeProject),
    };
  }

  private async related(project: ProjectRow): Promise<ProjectRow[]> {
    const tag = splitTags(project.tags)[0] ?? "";
    let related = (
      await this.projects.list({ page: 1, perPage: 6, activeOnly: true, tag })
    ).items.filter((item) => item.id !== project.id);
    if (related.length < 3) {
      const latest = (await this.projects.list({ page: 1, perPage: 8, activeOnly: true, order: "newest" })).items;
      const seen = new Set(related.map((item) => item.id));
      related = [...related, ...latest.filter((item) => item.id !== project.id && !seen.has(item.id))];
    }
    return related.slice(0, 3);
  }

  @Get("github")
  async githubPayload(@Req() request: FastifyRequest): Promise<GithubResponse> {
    const query = listQuery(6).parse(request.query ?? {});
    const username = await this.settings.get("github_username", "");
    const bundle = await this.github.bundle(username);
    if (!bundle?.user) {
      throw new ApiException(502, "github_unavailable", "Не вдалося отримати дані GitHub.", undefined, {
        username,
      });
    }
    const page = Math.min(query.page, Math.max(1, Math.ceil(bundle.repos.length / query.perPage)));
    const start = (page - 1) * query.perPage;
    const repos = bundle.repos.slice(start, start + query.perPage);
    const total = bundle.repos.length;
    const totalPages = Math.max(1, Math.ceil(total / query.perPage));

    const counts = new Map<string, number>();
    for (const repo of bundle.repos) {
      if (!repo.language) continue;
      counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
    }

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
          topics: repo.topics ?? [],
          updated_at: repo.updated_at,
        })),
        languages: [...counts.entries()]
          .map(([language, count]) => ({ language, count }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 6),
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
  }
}
