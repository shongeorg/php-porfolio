import { readFormData, sendRedirect, setCookie } from "h3";

export default defineEventHandler(async (event) => {
  const form = await readFormData(event);
  const next = safePath(String(form.get("next") ?? "/"), "/");
  const response = await backendFetch(event, "/api/theme", { method: "POST", body: form });
  if (!response.ok) {
    return sendRedirect(event, `${next}${next.includes("?") ? "&" : "?"}error=${encodeURIComponent("Не вдалося змінити тему.")}`, 303);
  }
  const payload = (await response.json()) as { theme: string };
  setCookie(event, "theme", payload.theme, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return sendRedirect(event, next, 303);
});
