import { cookieHeader, getSession, getSettings } from "$lib/server/api";

export const load = async ({ cookies, url }) => {
  const cookie = cookieHeader(cookies);
  const [settings, session] = await Promise.all([getSettings(), getSession(cookie)]);
  return { settings, session, path: url.pathname + url.search };
};
