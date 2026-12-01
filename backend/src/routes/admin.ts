import { Elysia } from "elysia";
import { currentAdmin } from "../auth";
import { csrfVerify } from "../csrf";
import { formFlag, formInt, formString, slugify, splitTags } from "../helpers";
import { logActivity, listActivity, recentActivity } from "../models/activity";
import {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  projectStats,
  uniqueSlug,
  updateProject,
  type ProjectInput,
} from "../models/project";
import { settingMap, settingSet } from "../models/setting";
import { listQuery, projectSchema, settingsSchema, zodErrors } from "../schemas";
import { deleteUpload, saveUpload } from "../uploads";
import type { ProjectRow } from "../db/schema";
import { csrfFailed, notFound, readForm, unauthorized, unprocessable } from "./http";
import { pageMeta, serializeActivity, serializeAdminProject, serializeProject } from "./serialize";

function idOf(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function projectValues(form: FormData, existing: ProjectRow | null): Record<string, unknown> {
  return {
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
}

async function prepareProject(form: FormData, existing: ProjectRow | null) {
  const values = projectValues(form, existing);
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

  const upload = await saveUpload(form.get("image"));
  if (upload.error) errors.push(upload.error);
  if (upload.path) image = upload.path;
  values.image = image;

  return { values, parsed, errors, uploaded: upload.path };
}

function toInput(values: Record<string, unknown>, data: { title: string; description: string; url: string; repoUrl: string; sortOrder: number }, slug: string): ProjectInput {
  return {
    title: data.title,
    slug,
    description: data.description,
    url: data.url,
    repoUrl: data.repoUrl,
    image: String(values.image ?? ""),
    tags: String(values.tags ?? ""),
    featured: values.featured ? 1 : 0,
    isActive: values.is_active ? 1 : 0,
    sortOrder: data.sortOrder,
  };
}

export const adminRoutes = new Elysia({ name: "admin-api", prefix: "/api/admin" })
  .derive({ as: "scoped" }, ({ request }) => ({ admin: currentAdmin(request) }))
  .get("/dashboard", ({ admin, set }) => {
    if (!admin) return unauthorized(set);
    const stats = projectStats();
    const activityCount = listActivity(1, 1).total;
    const latest = listProjects({ page: 1, perPage: 5, order: "newest" }).items.map(serializeAdminProject);
    const activity = recentActivity(5).map(serializeActivity);
    return { stats: { ...stats, activity: activityCount }, latest, activity };
  })
  .get("/projects", ({ request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const query = listQuery(8).parse(Object.fromEntries(new URL(request.url).searchParams));
    const result = listProjects({ page: query.page, perPage: query.perPage, search: query.search });
    return { items: result.items.map(serializeProject), meta: pageMeta(result), search: query.search };
  })
  .get("/projects/:id", ({ params, admin, set }) => {
    if (!admin) return unauthorized(set);
    const id = idOf(params.id);
    if (!id) return notFound(set, "Невірний ідентифікатор.");
    const project = getProject(id);
    if (!project) return notFound(set, "Проєкт не знайдено.");
    return { project: serializeAdminProject(project) };
  })
  .post("/projects", async ({ request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const prepared = await prepareProject(form, null);
    if (prepared.errors.length || !prepared.parsed.success) {
      if (prepared.uploaded) deleteUpload(prepared.uploaded);
      return unprocessable(set, prepared.errors, prepared.values);
    }

    const data = prepared.parsed.data;
    const slug = uniqueSlug(slugify(String(prepared.values.slug || data.title || "project")), undefined);
    const project = createProject(toInput(prepared.values, data, slug));
    logActivity(admin.username, "Створення проєкту", "project", project.id, project.title);
    return {
      project: serializeAdminProject(project),
      notice: `Проєкт «${project.title}» створено.`,
    };
  })
  .post("/projects/:id", async ({ params, request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const id = idOf(params.id);
    if (!id) return notFound(set, "Невірний ідентифікатор.");
    const existing = getProject(id);
    if (!existing) return notFound(set, "Проєкт не знайдено.");

    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const prepared = await prepareProject(form, existing);
    if (prepared.errors.length || !prepared.parsed.success) {
      if (prepared.uploaded) deleteUpload(prepared.uploaded);
      return unprocessable(set, prepared.errors, prepared.values);
    }

    const data = prepared.parsed.data;
    const slug = uniqueSlug(slugify(String(prepared.values.slug || data.title || "project")), id);
    const project = updateProject(id, toInput(prepared.values, data, slug));
    if (!project) return notFound(set, "Проєкт не знайдено.");
    if (existing.image && existing.image !== project.image) deleteUpload(existing.image);
    logActivity(admin.username, "Редагування проєкту", "project", project.id, project.title);
    return {
      project: serializeAdminProject(project),
      notice: `Проєкт «${project.title}» оновлено.`,
    };
  })
  .post("/projects/:id/delete", async ({ params, request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const id = idOf(params.id);
    if (!id) return notFound(set, "Невірний ідентифікатор.");
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const project = deleteProject(id);
    if (!project) return notFound(set, "Проєкт уже видалено.");
    if (project.image) deleteUpload(project.image);
    logActivity(admin.username, "Видалення проєкту", "project", project.id, project.title);
    return { notice: `Проєкт «${project.title}» видалено.` };
  })
  .get("/settings", ({ admin, set }) => {
    if (!admin) return unauthorized(set);
    return { values: settingMap() };
  })
  .post("/settings", async ({ request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const current = settingMap();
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
    if (!parsed.success) return unprocessable(set, zodErrors(parsed.error), values);

    for (const [key, value] of Object.entries(parsed.data)) settingSet(key, String(value));
    logActivity(admin.username, "Оновлення налаштувань", "settings", null, "налаштування сайту");
    return { values: parsed.data, notice: "Налаштування збережено." };
  })
  .get("/activity", ({ request, admin, set }) => {
    if (!admin) return unauthorized(set);
    const query = listQuery(15).parse(Object.fromEntries(new URL(request.url).searchParams));
    const result = listActivity(query.page, query.perPage);
    return { items: result.items.map(serializeActivity), meta: pageMeta(result) };
  });
