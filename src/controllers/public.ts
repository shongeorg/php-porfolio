import type { BunRequest } from "bun";
import { csrfVerify } from "../csrf";
import { getGithubBundle } from "../github";
import { esc, html, parsePage, redirect, safePath } from "../helpers";
import { logActivity } from "../models/activity";
import { getProjectBySlug, listProjects, type ProjectListOptions } from "../models/project";
import { settingGet } from "../models/setting";
import { THEME_COOKIE } from "../config";
import { isTheme } from "../theme";
import { aboutView, githubView, homeView, notFoundView, projectDetailView, projectsView } from "../views/public";
import type { PageResult, ProjectRow } from "../types";

type Params = BunRequest<string>;

export const publicController = {
  home(req: Params): Response {
    const featured = listProjects({ page: 1, perPage: 3, activeOnly: true, featuredOnly: true }).items;
    const latest = listProjects({ page: 1, perPage: 3, activeOnly: true, order: "newest" }).items;
    return html(homeView({ req, active: "home" }, featured, latest));
  },

  projects(req: Params): Response {
    const url = new URL(req.url);
    const { page, perPage } = parsePage(url, 9);
    const search = url.searchParams.get("search")?.trim() ?? "";
    const tag = url.searchParams.get("tag")?.trim() ?? "";
    const options: ProjectListOptions = { page, perPage, search, tag, activeOnly: true };
    const result = listProjects(options);
    return html(projectsView({ req, active: "projects" }, result, { search, tag }));
  },

  projectDetail(req: Params): Response {
    const slug = req.params.slug ?? "";
    const project = getProjectBySlug(slug);
    if (!project || project.is_active !== 1) {
      return html(notFoundView({ req }), 404);
    }
    const tag = project.tags.split(",")[0]?.trim() ?? "";
    let related = listProjects({ page: 1, perPage: 6, activeOnly: true, tag }).items.filter(
      (item) => item.id !== project.id,
    );
    if (related.length < 3) {
      const latest = listProjects({ page: 1, perPage: 8, activeOnly: true, order: "newest" }).items;
      const seen = new Set(related.map((item) => item.id));
      related = [...related, ...latest.filter((item) => item.id !== project.id && !seen.has(item.id))];
    }
    return html(projectDetailView({ req, active: "projects" }, project, related.slice(0, 3)));
  },

  async github(req: Params): Promise<Response> {
    const url = new URL(req.url);
    const { page, perPage } = parsePage(url, 6);
    const username = settingGet("github_username", "");
    const bundle = await getGithubBundle(username);
    return html(githubView({ req, active: "github" }, bundle, page, perPage));
  },

  about(req: Params): Response {
    return html(aboutView({ req, active: "about" }));
  },

  notFound(req: Params): Response {
    return html(notFoundView({ req }), 404);
  },

  async theme(req: Params): Promise<Response> {
    const form = await req.formData();
    const next = safePath(String(form.get("next") ?? "/"), "/");
    if (!csrfVerify(req, form.get("_csrf"))) {
      return redirect(`${next}${next.includes("?") ? "&" : "?"}error=${encodeURIComponent("Не вдалося змінити тему.")}`);
    }
    const theme = String(form.get("theme") ?? "");
    if (!isTheme(theme)) {
      return redirect(`${next}${next.includes("?") ? "&" : "?"}error=${encodeURIComponent("Невідома тема.")}`);
    }
    req.cookies.set(THEME_COOKIE, theme, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    logActivity("guest", "Зміна теми", "theme", null, theme);
    return redirect(next);
  },

  sitemap(req: Params): Response {
    const base = new URL(req.url).origin;
    const projects = collectActiveProjects();
    const staticPages = [
      { path: "/", priority: "1.0" },
      { path: "/projects", priority: "0.9" },
      { path: "/github", priority: "0.7" },
      { path: "/about", priority: "0.7" },
    ];
    const urls = [
      ...staticPages.map(
        (item) => `<url><loc>${esc(new URL(item.path, base).toString())}</loc><priority>${item.priority}</priority></url>`,
      ),
      ...projects.map(
        (project) =>
          `<url><loc>${esc(new URL(`/projects/${project.slug}`, base).toString())}</loc><lastmod>${esc(project.updated_at.slice(0, 10))}</lastmod><priority>0.8</priority></url>`,
      ),
    ];
    const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;
    return new Response(body, { headers: { "content-type": "application/xml; charset=utf-8" } });
  },

  robots(req: Params): Response {
    const origin = new URL(req.url).origin;
    const body = `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`;
    return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};

function collectActiveProjects(): ProjectRow[] {
  const all: ProjectRow[] = [];
  let page = 1;
  while (true) {
    const result: PageResult<ProjectRow> = listProjects({ page, perPage: 48, activeOnly: true });
    all.push(...result.items);
    if (page >= result.totalPages) break;
    page += 1;
  }
  return all;
}
