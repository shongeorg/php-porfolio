import { env } from "$env/dynamic/private";
import type { Cookies } from "@sveltejs/kit";
import type { AdminProject, ProjectFormValues, SessionData } from "$lib/types";

export const API_URL = (env.API_URL ?? "http://localhost:3001").replace(/\/+$/, "");

export type ApiInit = {
  method?: string;
  cookie?: string | null;
  body?: BodyInit | null;
  headers?: HeadersInit;
};

export function cookieHeader(cookies: Cookies): string {
  return cookies
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join("; ");
}

export async function api(path: string, init: ApiInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  if (init.cookie) headers.set("cookie", init.cookie);
  return fetch(`${API_URL}${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body ?? undefined,
  });
}

export async function apiJson<T>(path: string, init: ApiInit = {}): Promise<T> {
  const response = await api(path, init);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`API ${path} → ${response.status}: ${text}`);
  }
  return (await response.json()) as T;
}

export async function getSession(cookie: string): Promise<SessionData> {
  const response = await api("/api/session", { cookie });
  if (!response.ok) return { admin: null, csrfToken: "", theme: "system" };
  return (await response.json()) as SessionData;
}

let settingsCache: { at: number; value: Record<string, string> } | null = null;

export function clearSettingsCache(): void {
  settingsCache = null;
}

export async function getSettings(): Promise<Record<string, string>> {
  if (settingsCache && Date.now() - settingsCache.at < 5000) return settingsCache.value;
  try {
    const response = await api("/api/settings");
    if (!response.ok) return settingsCache?.value ?? {};
    const value = (await response.json()) as Record<string, string>;
    settingsCache = { at: Date.now(), value };
    return value;
  } catch {
    return settingsCache?.value ?? {};
  }
}

export function formDataFrom(form: FormData): FormData {
  const copy = new FormData();
  for (const [key, value] of form) copy.set(key, value);
  return copy;
}

export type ApiFailure = {
  status: number;
  message: string;
  errors: string[];
  values: Record<string, unknown> | null;
};

export async function parseFailure(response: Response): Promise<ApiFailure> {
  let message = "Не вдалося виконати запит.";
  let errors: string[] = [];
  let values: Record<string, unknown> | null = null;
  try {
    const payload = (await response.json()) as {
      message?: string;
      errors?: string[];
      values?: Record<string, unknown>;
    };
    message = payload.message ?? message;
    errors = Array.isArray(payload.errors) ? payload.errors : [];
    values = payload.values ?? null;
  } catch {
    errors = [];
  }
  if (!errors.length && message) errors = [message];
  return { status: response.status, message, errors, values };
}

export function emptyProjectValues(): ProjectFormValues {
  return {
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
}

export function adminProjectToValues(project: AdminProject): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url,
    repo_url: project.repo_url,
    image: project.image,
    tags: project.tags,
    featured: project.featured,
    is_active: project.is_active,
    sort_order: project.sort_order,
  };
}

export function valuesFromPayload(payload: Record<string, unknown> | null): ProjectFormValues | null {
  if (!payload) return null;
  return {
    title: String(payload.title ?? ""),
    slug: String(payload.slug ?? ""),
    description: String(payload.description ?? ""),
    url: String(payload.url ?? ""),
    repo_url: String(payload.repo_url ?? ""),
    image: String(payload.image ?? ""),
    tags: String(payload.tags ?? ""),
    featured: Boolean(payload.featured),
    is_active: payload.is_active === undefined ? true : Boolean(payload.is_active),
    sort_order: Number(payload.sort_order ?? 0) || 0,
  };
}

export function withFlash(path: string, key: "notice" | "error", message: string): string {
  const url = new URL(path, "http://local");
  url.searchParams.set(key, message);
  return url.pathname + url.search;
}
