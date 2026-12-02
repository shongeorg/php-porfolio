import { z } from "zod";

export const THEMES = ["system", "light", "dark"] as const;
export const themeValues = THEMES;

const HEX = /^#[0-9a-fA-F]{6}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const URL = /^https?:\/\/\S+$/i;
const GITHUB = /^[a-zA-Z0-9-]{1,39}$/;

export function listQuery(defaultPerPage = 9) {
  return z.object({
    page: z.coerce.number().int().min(1).catch(1),
    perPage: z.coerce.number().int().min(1).max(48).catch(defaultPerPage),
    search: z.string().trim().max(120).catch(""),
    tag: z.string().trim().max(60).catch(""),
    featured: z.enum(["0", "1"]).catch("0"),
    order: z.enum(["manual", "newest"]).catch("manual"),
  });
}

export const loginSchema = z.object({
  username: z.string().trim().min(1, "Вкажи логін.").max(80, "Логін задовгий."),
  password: z.string().min(1, "Вкажи пароль.").max(200, "Пароль задовгий."),
});

export const themeSchema = z.object({
  theme: z.enum(THEMES, { error: "Невідома тема." }),
  next: z.string().trim().max(500).catch("/"),
});

export const projectSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Вкажи назву проєкту.")
    .max(120, "Назва має бути коротшою за 120 символів."),
  description: z
    .string()
    .trim()
    .min(1, "Додай опис проєкту.")
    .max(4000, "Опис має бути коротшим за 4000 символів."),
  url: z
    .string()
    .trim()
    .max(500, "URL задовгий.")
    .refine((value) => !value || URL.test(value), "Демо-URL має починатися з http:// або https://."),
  repoUrl: z
    .string()
    .trim()
    .max(500, "URL задовгий.")
    .refine((value) => !value || URL.test(value), "URL репозиторію має починатися з http:// або https://."),
  sortOrder: z.coerce.number().int().catch(0),
});

export const settingsSchema = z.object({
  site_title: z.string().trim().min(1, "Назва сайту не може бути порожньою.").max(80, "Назва сайту задовга."),
  site_tagline: z.string().trim().max(160, "Слоган задовгий.").catch(""),
  site_description: z.string().trim().max(300, "SEO-опис задовгий.").catch(""),
  owner_name: z.string().trim().max(80, "Ім'я задовге.").catch(""),
  owner_role: z.string().trim().max(120, "Роль задовга.").catch(""),
  about_text: z.string().trim().max(2000, "Текст «Про мене» задовгий.").catch(""),
  contact_email: z
    .string()
    .trim()
    .max(200, "Email задовгий.")
    .refine((value) => !value || EMAIL.test(value), "Email має некоректний формат."),
  github_username: z
    .string()
    .trim()
    .max(60, "GitHub-нік задовгий.")
    .refine((value) => !value || GITHUB.test(value), "GitHub-нік може містити лише латиницю, цифри та дефіс."),
  github_location: z.string().trim().max(80, "Локація задовга.").catch(""),
  theme: z.enum(THEMES, { error: "Невідома тема." }),
  accent: z.string().trim().regex(HEX, "Акцентний колір має бути у форматі #rrggbb."),
});

export function zodErrors(error: z.ZodError): string[] {
  return error.issues.map((issue) => issue.message);
}

export type Theme = (typeof THEMES)[number];
export type ListQuery = z.infer<ReturnType<typeof listQuery>>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ThemeInput = z.infer<typeof themeSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;

export type PageMeta = {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
};

export type Project = {
  id: number;
  title: string;
  slug: string;
  description: string;
  url: string | null;
  repo_url: string | null;
  image: string | null;
  tags: string[];
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type AdminProject = {
  id: number;
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProjectFormValues = {
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
};

export type Activity = {
  id: number;
  actor: string;
  action: string;
  entity: string;
  entity_id: number | null;
  details: string;
  created_at: string;
};

export type SessionData = {
  admin: { id: number; username: string } | null;
  csrfToken: string;
  theme: string;
};

export type Stats = {
  total: number;
  active: number;
  featured: number;
};

export type SiteData = {
  settings: Record<string, string>;
  session: SessionData;
};

export type GithubUser = {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  company: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
};

export type GithubRepo = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  updated_at: string;
};

export type GithubPayload = {
  user: GithubUser;
  repos: GithubRepo[];
  languages: Array<{ language: string; count: number }>;
  top: Array<{ name: string; html_url: string; stars: number }>;
};

export type ProjectListResponse = {
  data: Project[];
  tags: string[];
  meta: PageMeta & { filters: { search: string; tag: string; featured: boolean } };
};

export type ProjectDetailResponse = {
  data: Project;
  related: Project[];
};

export type AdminProjectListResponse = {
  items: Project[];
  meta: PageMeta;
  search: string;
};

export type AdminDashboardResponse = {
  stats: Stats & { activity: number };
  latest: AdminProject[];
  activity: Activity[];
};

export type AdminActivityResponse = {
  items: Activity[];
  meta: PageMeta;
};

export type GithubResponse = {
  data: GithubPayload;
  meta: PageMeta & { fetchedAt: string; stale: boolean };
};

export type HealthResponse = {
  status: string;
  runtime: string;
  framework: string;
  time: string;
};

export type ApiFailure = {
  error: string;
  message: string;
  errors?: string[];
  values?: Record<string, unknown>;
};

export type NoticeResponse = {
  notice: string;
};
