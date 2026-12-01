import { fail, redirect } from "@sveltejs/kit";
import { api, formDataFrom } from "$lib/server/api";
import type { Actions, PageServerLoad } from "./$types";

function safePath(value: string, fallback = "/admin"): string {
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export const load: PageServerLoad = async ({ parent, url }) => {
  const { session } = await parent();
  if (session.admin) throw redirect(303, "/admin");
  return {
    csrfToken: session.csrfToken,
    next: url.searchParams.get("next") ?? "/admin",
  };
};

export const actions: Actions = {
  default: async ({ request, cookies, url }) => {
    const form = await request.formData();
    const username = String(form.get("username") ?? "");
    const next = safePath(String(form.get("next") ?? "/admin"), "/admin");

    const response = await api("/api/auth/login", {
      method: "POST",
      body: formDataFrom(form),
      cookie: request.headers.get("cookie"),
    });

    if (!response.ok) {
      let message = "Невірний логін або пароль.";
      try {
        const payload = (await response.json()) as { message?: string };
        message = payload.message ?? message;
      } catch {
        message = "Не вдалося увійти.";
      }
      return fail(response.status === 403 ? 403 : 401, { error: message, username });
    }

    const result = (await response.json()) as { token: string; next: string };
    cookies.set("session", result.token, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      secure: url.protocol === "https:",
    });
    throw redirect(303, safePath(result.next ?? next, "/admin"));
  },
};
