import { redirect } from "@sveltejs/kit";
import { api, formDataFrom, withFlash } from "$lib/server/api";
import type { RequestHandler } from "./$types";

function safePath(value: string, fallback = "/"): string {
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export const POST: RequestHandler = async ({ request, cookies }) => {
  const form = await request.formData();
  const next = safePath(String(form.get("next") ?? "/"), "/");
  const response = await api("/api/theme", {
    method: "POST",
    body: formDataFrom(form),
    cookie: request.headers.get("cookie"),
  });
  if (!response.ok) throw redirect(303, withFlash(next, "error", "Не вдалося змінити тему."));
  const result = (await response.json()) as { theme: string };
  cookies.set("theme", result.theme, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  throw redirect(303, next);
};
