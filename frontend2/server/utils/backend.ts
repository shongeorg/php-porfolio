import { getHeader, getRequestURL, type H3Event } from "h3";

export function backendUrl(path: string): string {
  const config = useRuntimeConfig();
  return `${String(config.apiUrl).replace(/\/+$/, "")}${path}`;
}

export function safePath(value: string, fallback = "/"): string {
  return value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export async function backendFetch(
  event: H3Event,
  path: string,
  options: { method?: string; body?: BodyInit | null; headers?: Record<string, string> } = {},
): Promise<Response> {
  const headers = new Headers(options.headers);
  const cookie = getHeader(event, "cookie");
  if (cookie) headers.set("cookie", cookie);
  return fetch(backendUrl(path), { method: options.method ?? "GET", headers, body: options.body ?? undefined });
}

export type BackendFailure = {
  status: number;
  message: string;
  errors: string[];
  values: Record<string, unknown> | null;
};

export async function backendFailure(response: Response): Promise<BackendFailure> {
  let message = "Не вдалося виконати запит.";
  let errors: string[] = [];
  let values: Record<string, unknown> | null = null;
  try {
    const payload = (await response.json()) as { message?: string; errors?: string[]; values?: Record<string, unknown> };
    message = payload.message ?? message;
    errors = Array.isArray(payload.errors) ? payload.errors : [];
    values = payload.values ?? null;
  } catch {
    message = "Не вдалося виконати запит.";
  }
  return { status: response.status >= 400 ? response.status : 400, message, errors, values };
}

export function isHttps(event: H3Event): boolean {
  return getRequestURL(event).protocol === "https:";
}
