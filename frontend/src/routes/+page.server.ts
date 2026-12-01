import type { Project, Stats } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";

type ListResponse = { data: Project[] };

export const load = async ({ cookies }) => {
  const cookie = cookieHeader(cookies);
  const [featured, latest, stats] = await Promise.all([
    apiJson<ListResponse>("/api/projects?featured=1&perPage=3&page=1", { cookie }),
    apiJson<ListResponse>("/api/projects?perPage=3&order=newest&page=1", { cookie }),
    apiJson<Stats>("/api/stats", { cookie }),
  ]);
  return { featured: featured.data, latest: latest.data, stats };
};
