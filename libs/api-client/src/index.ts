import type {
  AdminActivityResponse,
  AdminDashboardResponse,
  AdminProject,
  AdminProjectListResponse,
  GithubResponse,
  HealthResponse,
  NoticeResponse,
  ProjectDetailResponse,
  ProjectListResponse,
  SessionData,
  SettingsInput,
  Stats,
} from "@portfolio/contracts";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly body: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type RequestOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: BodyInit | null;
  cookie?: string | null;
};

export function createApiClient(baseUrl: string) {
  const root = baseUrl.replace(/\/+$/, "");

  async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const headers = new Headers(options.headers);
    if (options.cookie) headers.set("cookie", options.cookie);
    const response = await fetch(`${root}${path}`, {
      method: options.method ?? "GET",
      headers,
      body: options.body ?? undefined,
      cache: "no-store",
    });
    const payload = (await response.json().catch(() => null)) as unknown;
    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && "message" in payload
          ? String((payload as { message?: string }).message)
          : "Не вдалося виконати запит.";
      throw new ApiError(response.status, message, payload);
    }
    return payload as T;
  }

  return {
    request,
    health: () => request<HealthResponse>("/api/health"),
    settings: () => request<Record<string, string>>("/api/settings"),
    stats: () => request<Stats>("/api/stats"),
    session: (cookie?: string | null) => request<SessionData>("/api/session", { cookie }),
    projects: (query: Record<string, string | number>, cookie?: string | null) =>
      request<ProjectListResponse>(`/api/projects?${new URLSearchParams(stringify(query)).toString()}`, {
        cookie,
      }),
    project: (slug: string) => request<ProjectDetailResponse>(`/api/projects/${encodeURIComponent(slug)}`),
    github: (query: Record<string, string | number>) =>
      request<GithubResponse>(`/api/github?${new URLSearchParams(stringify(query)).toString()}`),
    admin: {
      dashboard: (cookie?: string | null) =>
        request<AdminDashboardResponse>("/api/admin/dashboard", { cookie }),
      projects: (query: Record<string, string | number>, cookie?: string | null) =>
        request<AdminProjectListResponse>(
          `/api/admin/projects?${new URLSearchParams(stringify(query)).toString()}`,
          { cookie },
        ),
      project: (id: number, cookie?: string | null) =>
        request<{ project: AdminProject }>(`/api/admin/projects/${id}`, { cookie }),
      activity: (query: Record<string, string | number>, cookie?: string | null) =>
        request<AdminActivityResponse>(
          `/api/admin/activity?${new URLSearchParams(stringify(query)).toString()}`,
          { cookie },
        ),
      settings: (cookie?: string | null) =>
        request<{ values: Record<string, string> }>("/api/admin/settings", { cookie }),
      saveSettings: (form: FormData, cookie?: string | null) =>
        request<{ values: SettingsInput; notice: string }>("/api/admin/settings", {
          method: "POST",
          body: form,
          cookie,
        }),
      createProject: (form: FormData, cookie?: string | null) =>
        request<NoticeResponse>("/api/admin/projects", { method: "POST", body: form, cookie }),
      updateProject: (id: number, form: FormData, cookie?: string | null) =>
        request<NoticeResponse>(`/api/admin/projects/${id}`, { method: "POST", body: form, cookie }),
      deleteProject: (id: number, form: FormData, cookie?: string | null) =>
        request<NoticeResponse>(`/api/admin/projects/${id}/delete`, {
          method: "POST",
          body: form,
          cookie,
        }),
    },
    login: (form: FormData) =>
      request<{ token: string; admin: { id: number; username: string }; next: string }>("/api/auth/login", {
        method: "POST",
        body: form,
      }),
    logout: (form: FormData, cookie?: string | null) =>
      request<{ ok: true; notice: string }>("/api/auth/logout", { method: "POST", body: form, cookie }),
    theme: (form: FormData) =>
      request<{ theme: string; next: string }>("/api/theme", { method: "POST", body: form }),
  };
}

function stringify(query: Record<string, string | number>): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(query)) out[key] = String(value);
  return out;
}

export type ApiClient = ReturnType<typeof createApiClient>;
