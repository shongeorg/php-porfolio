import { fail, redirect } from "@sveltejs/kit";
import { api, clearSettingsCache, cookieHeader, formDataFrom, parseFailure } from "$lib/server/api";
import type { Actions, PageServerLoad } from "./$types";

type SettingsResponse = { values: Record<string, string> };

export const load: PageServerLoad = async ({ cookies }) => {
  const response = await api("/api/admin/settings", { cookie: cookieHeader(cookies) });
  if (!response.ok) return { values: {} as Record<string, string> };
  const result = (await response.json()) as SettingsResponse;
  return { values: result.values };
};

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const response = await api("/api/admin/settings", {
      method: "POST",
      body: formDataFrom(form),
      cookie: cookieHeader(cookies),
    });

    if (!response.ok) {
      const failure = await parseFailure(response);
      return fail(failure.status >= 400 ? failure.status : 400, {
        errors: failure.errors,
        values: failure.values ?? null,
      });
    }

    clearSettingsCache();
    const result = (await response.json()) as { notice?: string };
    throw redirect(303, `/admin/settings?notice=${encodeURIComponent(result.notice ?? "Налаштування збережено.")}`);
  },
};
