import { error } from "@sveltejs/kit";
import type { Project } from "$lib/types";
import { api, cookieHeader } from "$lib/server/api";

type DetailResponse = { data: Project; related: Project[] };

export const load = async ({ cookies, params }) => {
  const cookie = cookieHeader(cookies);
  const response = await api(`/api/projects/${encodeURIComponent(params.slug)}`, { cookie });
  if (response.status === 404) throw error(404, "Проєкт не знайдено.");
  if (!response.ok) throw error(502, "Не вдалося завантажити проєкт.");
  const result = (await response.json()) as DetailResponse;
  return { project: result.data, related: result.related };
};
