import type { PageMeta, Project } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";
import type { PageServerLoad } from "./$types";

type AdminList = { items: Project[]; meta: PageMeta; search: string };

export const load: PageServerLoad = async ({ cookies, url }) => {
  const cookie = cookieHeader(cookies);
  const page = url.searchParams.get("page") ?? "1";
  const perPage = url.searchParams.get("perPage") ?? "8";
  const search = url.searchParams.get("search")?.trim() ?? "";
  const query = new URLSearchParams({ page, perPage, search });
  const result = await apiJson<AdminList>(`/api/admin/projects?${query}`, { cookie });
  return { projects: result.items, meta: result.meta, search: result.search };
};
