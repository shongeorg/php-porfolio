import type { GithubPayload, PageMeta } from "$lib/types";
import { api, cookieHeader } from "$lib/server/api";

type GithubResponse = {
  data: GithubPayload;
  meta: PageMeta & { fetchedAt: string; stale: boolean };
};

export const load = async ({ cookies, url }) => {
  const cookie = cookieHeader(cookies);
  const page = url.searchParams.get("page") ?? "1";
  const perPage = url.searchParams.get("perPage") ?? "6";
  const query = new URLSearchParams({ page, perPage });
  const response = await api(`/api/github?${query}`, { cookie });
  if (!response.ok) return { payload: null, meta: null, stale: false, fetchedAt: "" };
  const result = (await response.json()) as GithubResponse;
  return {
    payload: result.data,
    meta: result.meta,
    stale: result.meta.stale,
    fetchedAt: result.meta.fetchedAt,
  };
};
