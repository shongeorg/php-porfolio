import { readFormData, setCookie } from "h3";

export default defineEventHandler(async (event) => {
  const form = await readFormData(event);
  const response = await backendFetch(event, "/api/auth/login", { method: "POST", body: form });
  const payload = (await response.json()) as { token?: string; next?: string; message?: string };

  if (!response.ok || !payload.token) {
    setResponseStatus(event, response.status || 401);
    return { error: payload.message ?? "Невірний логін або пароль." };
  }

  setCookie(event, "session", payload.token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    secure: isHttps(event),
  });

  return { next: safePath(payload.next ?? String(form.get("next") ?? "/admin"), "/admin") };
});
