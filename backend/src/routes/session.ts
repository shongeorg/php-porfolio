import { Elysia } from "elysia";
import { currentAdmin, sessionToken } from "../auth";
import { csrfToken, csrfVerify } from "../csrf";
import { formString, safePath } from "../helpers";
import { logActivity } from "../models/activity";
import { checkCredentials } from "../models/admin";
import { loginSchema, themeSchema, zodErrors } from "../schemas";
import { resolveTheme } from "../theme";
import { csrfFailed, readForm } from "./http";

export const sessionRoutes = new Elysia({ name: "session-api", prefix: "/api" })
  .get("/session", ({ request }) => {
    const admin = currentAdmin(request);
    return {
      admin: admin ? { id: admin.id, username: admin.username } : null,
      csrfToken: csrfToken(request),
      theme: resolveTheme(request),
    };
  })
  .post("/auth/login", async ({ request, set }) => {
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const parsed = loginSchema.safeParse({
      username: formString(form, "username"),
      password: formString(form, "password"),
    });
    if (!parsed.success) {
      set.status = 422;
      return { error: "validation", message: zodErrors(parsed.error).join(" "), errors: zodErrors(parsed.error) };
    }

    const admin = await checkCredentials(parsed.data.username, parsed.data.password);
    if (!admin) {
      logActivity(parsed.data.username || "guest", "Невдалий вхід", "auth", null, "невірні дані");
      set.status = 401;
      return { error: "invalid_credentials", message: "Невірний логін або пароль." };
    }

    logActivity(admin.username, "Вхід", "auth", admin.id, "успішно");
    return {
      token: sessionToken(admin),
      admin: { id: admin.id, username: admin.username },
      next: safePath(formString(form, "next", "/admin"), "/admin"),
    };
  })
  .post("/auth/logout", async ({ request, set }) => {
    const admin = currentAdmin(request);
    if (!admin) {
      set.status = 401;
      return { error: "unauthorized", message: "Сесія вже завершена." };
    }
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);
    logActivity(admin.username, "Вихід", "auth", admin.id, "сесію завершено");
    return { ok: true, notice: "Ти вийшов з акаунта." };
  })
  .post("/theme", async ({ request, set }) => {
    const form = await readForm(request);
    if (!csrfVerify(request, form.get("_csrf"))) return csrfFailed(set);

    const parsed = themeSchema.safeParse({ theme: formString(form, "theme"), next: formString(form, "next", "/") });
    if (!parsed.success) {
      set.status = 422;
      return { error: "validation", message: zodErrors(parsed.error).join(" ") };
    }

    const next = safePath(parsed.data.next, "/");
    logActivity("guest", "Зміна теми", "theme", null, parsed.data.theme);
    return { theme: parsed.data.theme, next };
  });
