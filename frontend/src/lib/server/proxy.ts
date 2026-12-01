import { API_URL } from "./api";

const SKIP_HEADERS = new Set(["host", "connection", "content-length", "accept-encoding"]);

export async function proxy(request: Request, path: string): Promise<Response> {
  const url = new URL(request.url);
  const target = `${API_URL}${path}${url.search}`;
  const headers = new Headers();
  request.headers.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase())) headers.set(key, value);
  });

  const init: RequestInit = { method: request.method, headers };
  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  const response = await fetch(target, init);
  const out = new Headers();
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === "content-encoding" || key.toLowerCase() === "content-length") return;
    out.set(key, value);
  });

  return new Response(response.body, { status: response.status, headers: out });
}
