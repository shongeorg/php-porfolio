import { cache } from "react";
import type { SessionData, SiteData } from "@portfolio/contracts";
import { api, cookieHeader } from "./server-api";

export const EMPTY_SESSION: SessionData = { admin: null, csrfToken: "", theme: "system" };

export const getSite = cache(async (): Promise<SiteData> => {
  const cookie = await cookieHeader();
  const [settings, session] = await Promise.all([
    api.settings().catch(() => ({})),
    api.session(cookie).catch(() => EMPTY_SESSION),
  ]);
  return { settings, session };
});
