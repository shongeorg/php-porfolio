import { redirect } from "@sveltejs/kit";
import { api, cookieHeader, formDataFrom } from "$lib/server/api";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, cookies, params }) => {
  const form = await request.formData();
  const response = await api(`/api/admin/projects/${params.id}/delete`, {
    method: "POST",
    body: formDataFrom(form),
    cookie: cookieHeader(cookies),
  });

  if (!response.ok) {
    let message = "Не вдалося видалити проєкт.";
    try {
      const payload = (await response.json()) as { message?: string };
      message = payload.message ?? message;
    } catch {
      message = "Не вдалося видалити проєкт.";
    }
    throw redirect(303, `/admin/projects?error=${encodeURIComponent(message)}`);
  }

  const result = (await response.json()) as { notice?: string };
  throw redirect(303, `/admin/projects?notice=${encodeURIComponent(result.notice ?? "Проєкт видалено.")}`);
};
