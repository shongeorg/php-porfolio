import type { Activity, PageMeta } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";
import type { PageServerLoad } from "./$types";

type ActivityList = { items: Activity[]; meta: PageMeta };

export const load: PageServerLoad = async ({ cookies, url }) => {
  const cookie = cookieHeader(cookies);
  const page = url.searchParams.get("page") ?? "1";
  const perPage = url.searchParams.get("perPage") ?? "15";
  const query = new URLSearchParams({ page, perPage });
  const result = await apiJson<ActivityList>(`/api/admin/activity?${query}`, { cookie });
  return { items: result.items, meta: result.meta };
};
