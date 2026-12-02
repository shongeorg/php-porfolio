"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/env";
import { backendFetch } from "@/lib/server-api";
import { safeNextPath } from "@/lib/paths";
import { submitForm, type ActionResult } from "@/lib/forms";

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;
const THEME_MAX_AGE = 60 * 60 * 24 * 365;

function noticeRedirect(path: string, notice: string): never {
  redirect(`${path}?notice=${encodeURIComponent(notice)}`);
}

export async function themeAction(formData: FormData): Promise<void> {
  const next = safeNextPath(String(formData.get("next") ?? "/"), "/");
  const response = await backendFetch("/api/theme", { method: "POST", body: formData });
  if (!response.ok) {
    const separator = next.includes("?") ? "&" : "?";
    redirect(`${next}${separator}error=${encodeURIComponent("Не вдалося змінити тему.")}`);
  }
  const payload = (await response.json()) as { theme: string };
  const store = await cookies();
  store.set("theme", payload.theme, { path: "/", sameSite: "lax", maxAge: THEME_MAX_AGE });
  redirect(next);
}

export async function loginAction(formData: FormData): Promise<ActionResult> {
  const fallback = safeNextPath(String(formData.get("next") ?? "/admin"), "/admin");
  const response = await backendFetch("/api/auth/login", { method: "POST", body: formData });
  const payload = (await response.json().catch(() => null)) as {
    token?: string;
    next?: string;
    message?: string;
  } | null;

  if (!response.ok || !payload?.token) {
    return { message: payload?.message ?? "Невірний логін або пароль." };
  }

  const store = await cookies();
  store.set("session", payload.token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    secure: SITE_URL.startsWith("https://"),
  });
  redirect(safeNextPath(payload.next ?? fallback, "/admin"));
}

export async function logoutAction(formData: FormData): Promise<void> {
  await backendFetch("/api/auth/logout", { method: "POST", body: formData }).catch(() => null);
  const store = await cookies();
  store.delete("session");
  redirect(`/admin/login?notice=${encodeURIComponent("Ти вийшов з акаунта.")}`);
}

export async function createProjectAction(formData: FormData): Promise<ActionResult> {
  const outcome = await submitForm("/api/admin/projects", formData);
  if (!outcome.ok) return outcome.result;
  const payload = outcome.payload as { notice?: string };
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
  noticeRedirect("/admin/projects", payload.notice ?? "Проєкт створено.");
}

export async function updateProjectAction(id: number, formData: FormData): Promise<ActionResult> {
  const outcome = await submitForm(`/api/admin/projects/${id}`, formData);
  if (!outcome.ok) return outcome.result;
  const payload = outcome.payload as { notice?: string };
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
  noticeRedirect("/admin/projects", payload.notice ?? "Проєкт оновлено.");
}

export async function deleteProjectAction(id: number, formData: FormData): Promise<ActionResult> {
  const outcome = await submitForm(`/api/admin/projects/${id}/delete`, formData);
  if (!outcome.ok) return outcome.result;
  const payload = outcome.payload as { notice?: string };
  revalidatePath("/admin/projects");
  revalidatePath("/projects");
  revalidatePath("/");
  noticeRedirect("/admin/projects", payload.notice ?? "Проєкт видалено.");
}

export async function saveSettingsAction(formData: FormData): Promise<ActionResult> {
  const outcome = await submitForm("/api/admin/settings", formData);
  if (!outcome.ok) return outcome.result;
  const payload = outcome.payload as { notice?: string };
  revalidatePath("/admin/settings");
  revalidatePath("/", "layout");
  noticeRedirect("/admin/settings", payload.notice ?? "Налаштування збережено.");
}
