import { error, fail, redirect } from "@sveltejs/kit";
import type { AdminProject } from "$lib/types";
import {
  adminProjectToValues,
  api,
  cookieHeader,
  formDataFrom,
  parseFailure,
  valuesFromPayload,
} from "$lib/server/api";
import type { Actions, PageServerLoad } from "./$types";

function idOf(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const load: PageServerLoad = async ({ cookies, params, parent }) => {
  const id = idOf(params.id);
  if (!id) throw error(404, "Проєкт не знайдено.");
  const [{ session }, response] = await Promise.all([
    parent(),
    api(`/api/admin/projects/${id}`, { cookie: cookieHeader(cookies) }),
  ]);
  if (response.status === 404) throw error(404, "Проєкт не знайдено.");
  if (!response.ok) throw error(502, "Не вдалося завантажити проєкт.");
  const result = (await response.json()) as { project: AdminProject };
  return { project: result.project, values: adminProjectToValues(result.project), csrfToken: session.csrfToken };
};

export const actions: Actions = {
  default: async ({ request, cookies, params }) => {
    const id = idOf(params.id ?? "");
    if (!id) throw error(404, "Проєкт не знайдено.");

    const form = await request.formData();
    const response = await api(`/api/admin/projects/${id}`, {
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
    throw redirect(303, `/admin/projects?notice=${encodeURIComponent(result.notice ?? "Проєкт оновлено.")}`);
  },
};
