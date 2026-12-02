import type { Hono } from "hono";
import { currentAdmin, sessionToken } from "../auth";
import { csrfToken, csrfVerify } from "../csrf";
import { formString, safePath } from "../helpers";
import { logActivity } from "../models/activity";
import { checkCredentials } from "../models/admin";
import { loginSchema, themeSchema, zodErrors } from "../schemas";
import { resolveTheme } from "../theme";
import { csrfFailed, readForm } from "./http";

export function registerSessionRoutes(app: Hono): void {
  app.get("/api/session", (c) => {
    const request = c.req.raw;
    const admin = currentAdmin(request);
    return c.json({
      admin: admin ? { id: admin.id, username: admin.username } : null,
      csrfToken: csrfToken(request),
      theme: resolveTheme(request),
    });
  });

  app.post("/api/auth/login", async (c) => {
    const request = c.req.raw;
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(c);

    const parsed = loginSchema.safeParse({
      username: formString(form, "username"),
      password: formString(form, "password"),
    });
    if (!parsed.success) {
      return c.json(
        { error: "validation", message: zodErrors(parsed.error).join(" "), errors: zodErrors(parsed.error) },
        422,
      );
    }

    const admin = await checkCredentials(parsed.data.username, parsed.data.password);
    if (!admin) {
      logActivity(parsed.data.username || "guest", "Невдалий вхід", "auth", null, "невірні дані");
      return c.json({ error: "invalid_credentials", message: "Невірний логін або пароль." }, 401);
    }

    logActivity(admin.username, "Вхід", "auth", admin.id, "успішно");
    return c.json({
      token: sessionToken(admin),
      admin: { id: admin.id, username: admin.username },
      next: safePath(formString(form, "next", "/admin"), "/admin"),
    });
  });

  app.post("/api/auth/logout", async (c) => {
    const request = c.req.raw;
    const admin = currentAdmin(request);
    if (!admin) return c.json({ error: "unauthorized", message: "Сесія вже завершена." }, 401);
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(c);
    logActivity(admin.username, "Вихід", "auth", admin.id, "сесію завершено");
    return c.json({ ok: true, notice: "Ти вийшов з акаунта." });
  });

  app.post("/api/theme", async (c) => {
    const request = c.req.raw;
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(c);

    const parsed = themeSchema.safeParse({ theme: formString(form, "theme"), next: formString(form, "next", "/") });
    if (!parsed.success) {
      return c.json({ error: "validation", message: zodErrors(parsed.error).join(" ") }, 422);
    }

    const next = safePath(parsed.data.next, "/");
    logActivity("guest", "Зміна теми", "theme", null, parsed.data.theme);
    return c.json({ theme: parsed.data.theme, next });
  });
}
