import { fail, redirect } from "@sveltejs/kit";
import {
  api,
  cookieHeader,
  emptyProjectValues,
  formDataFrom,
  parseFailure,
  valuesFromPayload,
} from "$lib/server/api";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ parent }) => {
  const { session } = await parent();
  return { values: emptyProjectValues(), csrfToken: session.csrfToken };
};

export const actions: Actions = {
  default: async ({ request, cookies }) => {
    const form = await request.formData();
    const response = await api("/api/admin/projects", {
      method: "POST",
      body: formDataFrom(form),
      cookie: cookieHeader(cookies),
    });

    if (!response.ok) {
      const failure = await parseFailure(response);
      return fail(failure.status >= 400 ? failure.status : 400, {
        errors: failure.errors,
        values: valuesFromPayload(failure.values),
      });
    }

    const result = (await response.json()) as { notice?: string };
    throw redirect(303, `/admin/projects?notice=${encodeURIComponent(result.notice ?? "Проєкт створено.")}`);
  },
};
