import type { BunRequest } from "bun";
import { checkCredentials } from "../models/admin";
import { startSession, endSession, requireAdmin } from "../auth";
import { csrfVerify } from "../csrf";
import {
  formFlag,
  formInt,
  formString,
  parsePage,
  redirect,
  safePath,
  slugify,
  splitTags,
} from "../helpers";
import { isTheme } from "../theme";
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
import { deleteUpload, saveUpload } from "../uploads";
import {
  activityView,
  adminNotFound,
  dashboardView,
  loginView,
  projectFormView,
  projectToForm,
  projectsAdminView,
  settingsView,
  type AdminPageOptions,
  type ProjectFormValues,
} from "../views/admin";
import type { AdminRow, ProjectRow } from "../types";

type Params = BunRequest<string>;

const ADMIN_PER_PAGE = 8;
const ACTIVITY_PER_PAGE = 15;

type ProjectDraft = {
  values: ProjectFormValues;
  errors: string[];
  uploaded: string;
};

function routeId(req: Params): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function optionsFor(req: Params, admin: AdminRow, active: string): AdminPageOptions {
  return { req, admin, active };
}

function csrfMessage(): string {
  return "Сесія форми застаріла. Онови сторінку й спробуй ще раз.";
}

async function readProjectForm(req: Params, existing: ProjectRow | null): Promise<ProjectDraft> {
  const form = await req.formData();
  const errors: string[] = [];
  if (!csrfVerify(req, form.get("_csrf"))) errors.push(csrfMessage());

  const title = formString(form, "title");
  const description = formString(form, "description");
  const rawUrl = formString(form, "url");
  const rawRepoUrl = formString(form, "repo_url");
  const tags = splitTags(formString(form, "tags")).join(", ");
  const providedSlug = formString(form, "slug");
  const sortOrder = formInt(form, "sort_order", 0);
  const featured = formFlag(form, "featured") === 1;
  const isActive = formFlag(form, "is_active") === 1;

  if (!title) errors.push("Вкажи назву проєкту.");
  if (title.length > 120) errors.push("Назва має бути коротшою за 120 символів.");
  if (!description) errors.push("Додай опис проєкту.");
  if (rawUrl && !/^https?:\/\/\S+$/i.test(rawUrl)) errors.push("Демо-URL має починатися з http:// або https://.");
  if (rawRepoUrl && !/^https?:\/\/\S+$/i.test(rawRepoUrl)) {
    errors.push("URL репозиторію має починатися з http:// або https://.");
  }

  const slugBase = slugify(providedSlug || title || "project");
  const slug = uniqueSlug(slugBase, existing?.id);

  let image = existing?.image ?? "";
  if (form.get("remove_image") !== null) image = "";
  const upload = await saveUpload(form.get("image"));
  if (upload.error) errors.push(upload.error);
  if (upload.path) image = upload.path;

  const values: ProjectFormValues = {
    title,
    slug,
    description,
    url: rawUrl,
    repo_url: rawRepoUrl,
    image,
    tags,
    featured,
    is_active: isActive,
    sort_order: sortOrder,
  };

  return { values, errors, uploaded: upload.path };
}

function toInput(values: ProjectFormValues): ProjectInput {
  return {
    title: values.title,
    slug: values.slug,
    description: values.description,
    url: values.url,
    repo_url: values.repo_url,
    image: values.image,
    tags: values.tags,
    featured: values.featured ? 1 : 0,
    is_active: values.is_active ? 1 : 0,
    sort_order: values.sort_order,
  };
}

export const adminController = {
  loginPage(req: Params): Response {
    const admin = requireAdmin(req);
    if (!(admin instanceof Response)) return redirect("/admin");
    return loginView(req);
  },

  async login(req: Params): Promise<Response> {
    const form = await req.formData();
    const username = formString(form, "username");
    const password = formString(form, "password");
    const next = safePath(formString(form, "next", "/admin"), "/admin");

    if (!csrfVerify(req, form.get("_csrf"))) {
      return loginView(req, csrfMessage(), username);
    }

    const admin = await checkCredentials(username, password);
    if (!admin) {
      logActivity(username || "guest", "Невдалий вхід", "auth", null, "невірні дані");
      return loginView(req, "Невірний логін або пароль.", username);
    }

    startSession(req, admin);
    logActivity(admin.username, "Вхід", "auth", admin.id, "успішно");
    return redirect(next);
  },

  async logout(req: Params): Promise<Response> {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const form = await req.formData();
    if (!csrfVerify(req, form.get("_csrf"))) {
      return redirect(`/admin?error=${encodeURIComponent(csrfMessage())}`);
    }
    endSession(req);
    logActivity(admin.username, "Вихід", "auth", admin.id, "сесію завершено");
    return redirect(`/admin/login?notice=${encodeURIComponent("Ти вийшов з акаунта.")}`);
  },

  dashboard(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const stats = projectStats();
    const activityCount = listActivity(1, 1).total;
    const latest = listProjects({ page: 1, perPage: 5, order: "newest" }).items;
    const activity = recentActivity(5);
    return dashboardView(
      optionsFor(req, admin, "dashboard"),
      { ...stats, activity: activityCount },
      latest,
      activity,
    );
  },

  projects(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const url = new URL(req.url);
    const { page, perPage } = parsePage(url, ADMIN_PER_PAGE);
    const search = url.searchParams.get("search")?.trim() ?? "";
    const result = listProjects({ page, perPage, search });
    return projectsAdminView(optionsFor(req, admin, "projects"), result, search);
  },

  newProjectPage(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const values: ProjectFormValues = {
      title: "",
      slug: "",
      description: "",
      url: "",
      repo_url: "",
      image: "",
      tags: "",
      featured: false,
      is_active: true,
      sort_order: 0,
    };
    return projectFormView(optionsFor(req, admin, "projects"), values);
  },

  async createProject(req: Params): Promise<Response> {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const draft = await readProjectForm(req, null);
    if (draft.errors.length) {
      if (draft.uploaded) deleteUpload(draft.uploaded);
      return projectFormView(optionsFor(req, admin, "projects"), draft.values, draft.errors);
    }
    const project = createProject(toInput(draft.values));
    logActivity(admin.username, "Створення проєкту", "project", project.id, project.title);
    return redirect(`/admin/projects?notice=${encodeURIComponent(`Проєкт «${project.title}» створено.`)}`);
  },

  editProjectPage(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const id = routeId(req);
    if (!id) return adminNotFound(optionsFor(req, admin, "projects"));
    const project = getProject(id);
    if (!project) return adminNotFound(optionsFor(req, admin, "projects"));
    return projectFormView(optionsFor(req, admin, "projects"), projectToForm(project), [], project);
  },

  async updateProject(req: Params): Promise<Response> {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const id = routeId(req);
    if (!id) return adminNotFound(optionsFor(req, admin, "projects"));
    const existing = getProject(id);
    if (!existing) return adminNotFound(optionsFor(req, admin, "projects"));

    const draft = await readProjectForm(req, existing);
    if (draft.errors.length) {
      if (draft.uploaded) deleteUpload(draft.uploaded);
      return projectFormView(optionsFor(req, admin, "projects"), draft.values, draft.errors, existing);
    }

    const updated = updateProject(id, toInput(draft.values));
    if (!updated) return adminNotFound(optionsFor(req, admin, "projects"));
    if (existing.image && existing.image !== updated.image) deleteUpload(existing.image);
    logActivity(admin.username, "Редагування проєкту", "project", updated.id, updated.title);
    return redirect(`/admin/projects?notice=${encodeURIComponent(`Проєкт «${updated.title}» оновлено.`)}`);
  },

  async removeProject(req: Params): Promise<Response> {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const id = routeId(req);
    if (!id) return redirect(`/admin/projects?error=${encodeURIComponent("Невірний ідентифікатор.")}`);

    const form = await req.formData();
    if (!csrfVerify(req, form.get("_csrf"))) {
      return redirect(`/admin/projects?error=${encodeURIComponent(csrfMessage())}`);
    }

    const project = deleteProject(id);
    if (!project) {
      return redirect(`/admin/projects?error=${encodeURIComponent("Проєкт уже видалено.")}`);
    }
    if (project.image) deleteUpload(project.image);
    logActivity(admin.username, "Видалення проєкту", "project", project.id, project.title);
    return redirect(`/admin/projects?notice=${encodeURIComponent(`Проєкт «${project.title}» видалено.`)}`);
  },

  settingsPage(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    return settingsView(optionsFor(req, admin, "settings"), settingMap());
  },

  async saveSettings(req: Params): Promise<Response> {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const form = await req.formData();
    const current = settingMap();
    const values: Record<string, string> = { ...current };
    const errors: string[] = [];

    if (!csrfVerify(req, form.get("_csrf"))) errors.push(csrfMessage());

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
    for (const key of keys) {
      const value = formString(form, key);
      values[key] = value;
    }

    values.accent = formString(form, "accent_text") || formString(form, "accent") || current.accent || "#e8572a";
    values.theme = formString(form, "theme", current.theme ?? "system");

    if (!values.site_title) errors.push("Назва сайту не може бути порожньою.");
    if (values.site_title && values.site_title.length > 80) errors.push("Назва сайту задовга.");
    if (values.contact_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.contact_email)) {
      errors.push("Email має некоректний формат.");
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(values.accent)) errors.push("Акцентний колір має бути у форматі #rrggbb.");
    if (!isTheme(values.theme)) errors.push("Невідома тема.");
    if (values.github_username && !/^[a-zA-Z0-9-]{1,39}$/.test(values.github_username)) {
      errors.push("GitHub-нік може містити лише латиницю, цифри та дефіс.");
    }

    if (errors.length) {
      return settingsView(optionsFor(req, admin, "settings"), values, errors);
    }

    for (const [key, value] of Object.entries(values)) settingSet(key, value);
    logActivity(admin.username, "Оновлення налаштувань", "settings", null, "налаштування сайту");
    return redirect(`/admin/settings?notice=${encodeURIComponent("Налаштування збережено.")}`);
  },

  activity(req: Params): Response {
    const admin = requireAdmin(req);
    if (admin instanceof Response) return admin;
    const { page, perPage } = parsePage(new URL(req.url), ACTIVITY_PER_PAGE);
    return activityView(optionsFor(req, admin, "activity"), listActivity(page, perPage));
  },
};
