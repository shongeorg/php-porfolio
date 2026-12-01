import type { PageMeta, Project } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";

type ListResponse = {
  data: Project[];
  tags: string[];
  meta: PageMeta & { filters: { search: string; tag: string } };
};

export const load = async ({ cookies, url }) => {
  const cookie = cookieHeader(cookies);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const tag = url.searchParams.get("tag")?.trim() ?? "";
  const page = url.searchParams.get("page") ?? "1";
  const perPage = url.searchParams.get("perPage") ?? "9";
  const query = new URLSearchParams({ page, perPage, search, tag });
  const result = await apiJson<ListResponse>(`/api/projects?${query}`, { cookie });
  return {
    projects: result.data,
    tags: result.tags,
    meta: result.meta,
    search,
    tag,
  };
};
