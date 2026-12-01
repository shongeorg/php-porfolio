import type { Activity, AdminProject, Stats } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";
import type { PageServerLoad } from "./$types";

type Dashboard = {
  stats: Stats & { activity: number };
  latest: AdminProject[];
  activity: Activity[];
};

export const load: PageServerLoad = async ({ cookies }) => {
  const cookie = cookieHeader(cookies);
  const dashboard = await apiJson<Dashboard>("/api/admin/dashboard", { cookie });
  return dashboard;
};
