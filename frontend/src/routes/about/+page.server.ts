import type { Stats } from "$lib/types";
import { apiJson, cookieHeader } from "$lib/server/api";

type Health = { runtime: string };

export const load = async ({ cookies }) => {
  const cookie = cookieHeader(cookies);
  const [stats, health] = await Promise.all([
    apiJson<Stats>("/api/stats", { cookie }),
    apiJson<Health>("/api/health", { cookie }),
  ]);
  return { stats, health };
};
