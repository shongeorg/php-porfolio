import type { SessionData, SiteData } from "~/types";

export function useApiBase(): string {
  const config = useRuntimeConfig();
  return import.meta.server ? String(config.apiUrl) : "";
}

export async function apiFetch<T>(path: string, options: Record<string, unknown> = {}): Promise<T> {
  const headers = import.meta.server ? useRequestHeaders(["cookie"]) : undefined;
  return (await $fetch(`${useApiBase()}${path}`, { headers, ...options })) as T;
}

export async function getSession(force = false): Promise<SessionData> {
  const state = useState<SessionData | null>("session", () => null);
  if (!force && state.value) return state.value;
  let session: SessionData;
  try {
    session = await apiFetch<SessionData>("/api/session");
  } catch {
    session = { admin: null, csrfToken: "", theme: "system" };
  }
  state.value = session;
  return session;
}

export function useSite() {
  return useAsyncData<SiteData>("site", async () => {
    const [settings, session] = await Promise.all([
      apiFetch<Record<string, string>>("/api/settings").catch(() => ({})),
      getSession(),
    ]);
    return { settings, session };
  });
}
