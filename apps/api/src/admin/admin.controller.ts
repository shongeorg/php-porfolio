import { Controller, Get, Param, Post, Req } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import {
  listQuery,
  projectSchema,
  settingsSchema,
  zodErrors,
  type AdminDashboardResponse,
  type AdminProject,
  type AdminProjectListResponse,
  type AdminActivityResponse,
  type Activity,
  type NoticeResponse,
} from "@portfolio/contracts";
import { ActivityService, serializeActivity } from "../activity/activity.service";
import { CsrfService } from "../common/csrf.service";
import { SessionService } from "../common/session.service";
import { csrfFailed, notFound, unauthorized, unprocessable } from "../common/api.exception";
import { formFlag, formInt, formString, idOf, readForm, slugify, splitTags } from "../common/helpers";
import {
  ProjectsService,
  pageMeta,
  serializeAdminProject,
  serializeProject,
} from "../projects/projects.service";
import { SettingsService } from "../settings/settings.service";
import { UploadsService } from "../uploads/uploads.service";
import type { Project as ProjectRow } from "../generated/prisma/client";

@Controller("api/admin")
export class AdminController {
  constructor(
    private readonly projects: ProjectsService,
    private readonly settings: SettingsService,
    private readonly activity: ActivityService,
    private readonly sessions: SessionService,
    private readonly csrf: CsrfService,
    private readonly uploads: UploadsService,
  ) {}

  private async requireAdmin(request: FastifyRequest): Promise<{ id: number; username: string }> {
    const admin = await this.sessions.currentAdmin(request);
    if (!admin) unauthorized();
    return admin;
  }

  private async prepareProject(form: FormData, existing: ProjectRow | null): Promise<{
    values: Record<string, unknown>;
    parsed: ReturnType<typeof projectSchema.safeParse>;
    errors: string[];
    uploaded: string;
  }> {
    const values: Record<string, unknown> = {
      title: formString(form, "title"),
      slug: formString(form, "slug"),
      description: formString(form, "description"),
      url: formString(form, "url"),
      repo_url: formString(form, "repo_url"),
      image: existing?.image ?? "",
      tags: splitTags(formString(form, "tags")).join(", "),
      featured: formFlag(form, "featured") === 1,
      is_active: formFlag(form, "is_active") === 1,
      sort_order: formInt(form, "sort_order", 0),
    };

    const parsed = projectSchema.safeParse({
      title: values.title,
      description: values.description,
      url: values.url,
      repoUrl: values.repo_url,
      sortOrder: values.sort_order,
    });

    const errors = parsed.success ? [] : zodErrors(parsed.error);
    let image = String(values.image ?? "");
    if (form.get("remove_image") !== null) image = "";

    const upload = await this.uploads.save(form.get("image"));
    if (upload.error) errors.push(upload.error);
    if (upload.path) image = upload.path;
    values.image = image;

    return { values, parsed, errors, uploaded: upload.path };
  }

  @Get("dashboard")
  async dashboard(@Req() request: FastifyRequest): Promise<AdminDashboardResponse> {
    await this.requireAdmin(request);
    const stats = await this.projects.stats();
    const activityCount = (await this.activity.list(1, 1)).total;
    const latest = (
      await this.projects.list({ page: 1, perPage: 5, order: "newest" })
    ).items.map(serializeAdminProject);
    return {
      stats: { ...stats, activity: activityCount },
      latest,
      activity: (await this.activity.recent(5)).map(serializeActivity),
    };
  }

  @Get("projects")
  async listProjects(@Req() request: FastifyRequest): Promise<AdminProjectListResponse> {
    await this.requireAdmin(request);
    const query = listQuery(8).parse(request.query ?? {});
    const result = await this.projects.list({
      page: query.page,
      perPage: query.perPage,
      search: query.search,
    });
    return {
      items: result.items.map(serializeProject),
      meta: pageMeta(result),
      search: query.search,
    };
  }

  @Get("projects/:id")
  async project(@Req() request: FastifyRequest, @Param("id") raw: string): Promise<{ project: AdminProject }> {
    await this.requireAdmin(request);
    const id = idOf(raw);
    if (!id) notFound("Невірний ідентифікатор.");
    const project = await this.projects.get(id);
    if (!project) notFound("Проєкт не знайдено.");
    return { project: serializeAdminProject(project as ProjectRow) };
  }

  @Post("projects")
  async createProject(@Req() request: FastifyRequest): Promise<{ project: AdminProject; notice: string }> {
    const admin = await this.requireAdmin(request);
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const prepared = await this.prepareProject(form, null);
    if (prepared.errors.length || !prepared.parsed.success) {
      if (prepared.uploaded) await this.uploads.delete(prepared.uploaded);
      unprocessable(prepared.errors, prepared.values);
    }

    const data = prepared.parsed.data!;
    const slug = await this.projects.uniqueSlug(
      slugify(String(prepared.values.slug || data.title || "project")),
    );
    const project = await this.projects.create(this.projects.toInput(prepared.values, data, slug));
    await this.activity.log(admin.username, "Створення проєкту", "project", project.id, project.title);
    return {
      project: serializeAdminProject(project),
      notice: `Проєкт «${project.title}» створено.`,
    };
  }

  @Post("projects/:id")
  async updateProject(
    @Req() request: FastifyRequest,
    @Param("id") raw: string,
  ): Promise<{ project: AdminProject; notice: string }> {
    const admin = await this.requireAdmin(request);
    const id = idOf(raw);
    if (!id) notFound("Невірний ідентифікатор.");
    const existing = await this.projects.get(id);
    if (!existing) notFound("Проєкт не знайдено.");

    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const prepared = await this.prepareProject(form, existing);
    if (prepared.errors.length || !prepared.parsed.success) {
      if (prepared.uploaded) await this.uploads.delete(prepared.uploaded);
      unprocessable(prepared.errors, prepared.values);
    }

    const data = prepared.parsed.data!;
    const slug = await this.projects.uniqueSlug(
      slugify(String(prepared.values.slug || data.title || "project")),
      id,
    );
    const project = await this.projects.update(id, this.projects.toInput(prepared.values, data, slug));
    if (!project) notFound("Проєкт не знайдено.");
    if (existing.image && existing.image !== project.image) await this.uploads.delete(existing.image);
    await this.activity.log(admin.username, "Редагування проєкту", "project", project.id, project.title);
    return {
      project: serializeAdminProject(project),
      notice: `Проєкт «${project.title}» оновлено.`,
    };
  }

  @Post("projects/:id/delete")
  async deleteProject(@Req() request: FastifyRequest, @Param("id") raw: string): Promise<NoticeResponse> {
    const admin = await this.requireAdmin(request);
    const id = idOf(raw);
    if (!id) notFound("Невірний ідентифікатор.");
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const project = await this.projects.delete(id);
    if (!project) notFound("Проєкт уже видалено.");
    if (project.image) await this.uploads.delete(project.image);
    await this.activity.log(admin.username, "Видалення проєкту", "project", project.id, project.title);
    return { notice: `Проєкт «${project.title}» видалено.` };
  }

  @Get("settings")
  async settingsValues(@Req() request: FastifyRequest): Promise<{ values: Record<string, string> }> {
    await this.requireAdmin(request);
    return { values: await this.settings.map() };
  }

  @Post("settings")
  async saveSettings(@Req() request: FastifyRequest): Promise<{ values: Record<string, string>; notice: string }> {
    const admin = await this.requireAdmin(request);
    const form = await readForm(request);
    if (!this.csrf.verify(request, form.get("_csrf"))) csrfFailed();

    const current = await this.settings.map();
    const values: Record<string, string> = { ...current };
    const keys = [
      "site_title",
      "site_tagline",
      "site_description",
      "owner_name",
      "owner_role",
      "about_text",
      "contact_email",
      "github_username",
      "github_location",
    ];
    for (const key of keys) values[key] = formString(form, key);
    values.accent = formString(form, "accent_text") || formString(form, "accent") || current.accent || "#e8572a";
    values.theme = formString(form, "theme", current.theme ?? "system");

    const parsed = settingsSchema.safeParse(values);
    if (!parsed.success) unprocessable(zodErrors(parsed.error), values);

    for (const [key, value] of Object.entries(parsed.data!)) await this.settings.set(key, String(value));
    await this.activity.log(admin.username, "Оновлення налаштувань", "settings", null, "налаштування сайту");
    return { values: parsed.data as Record<string, string>, notice: "Налаштування збережено." };
  }

  @Get("activity")
  async activityList(@Req() request: FastifyRequest): Promise<AdminActivityResponse> {
    await this.requireAdmin(request);
    const query = listQuery(15).parse(request.query ?? {});
    const result = await this.activity.list(query.page, query.perPage);
    return {
      items: result.items.map(serializeActivity) as Activity[],
      meta: pageMeta(result),
    };
  }
}
