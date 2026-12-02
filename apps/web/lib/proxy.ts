import { API_URL } from "./env";

const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
]);

const FORWARDED = [
  "cookie",
  "content-type",
  "accept",
  "accept-language",
  "if-none-match",
  "if-modified-since",
  "range",
];

export async function proxyToBackend(request: Request, targetPath: string): Promise<Response> {
  const headers = new Headers();
  for (const key of FORWARDED) {
    const value = request.headers.get(key);
    if (value) headers.set(key, value);
  }

  const method = request.method;
  const body = method === "GET" || method === "HEAD" ? undefined : await request.arrayBuffer();

  const response = await fetch(`${API_URL}${targetPath}`, {
    method,
    headers,
    body,
    redirect: "manual",
    cache: "no-store",
  });

  const output = new Headers();
  response.headers.forEach((value, key) => {
    if (!HOP_BY_HOP.has(key)) output.set(key, value);
  });

  return new Response(method === "HEAD" ? null : response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: output,
  });
}
