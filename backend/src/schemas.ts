import { z } from "zod";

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
  theme: z.enum(["system", "light", "dark"], { error: "Невідома тема." }),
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
  theme: z.enum(["system", "light", "dark"], { error: "Невідома тема." }),
  accent: z.string().trim().regex(HEX, "Акцентний колір має бути у форматі #rrggbb."),
});

export function zodErrors(error: z.ZodError): string[] {
  return error.issues.map((issue) => issue.message);
}
