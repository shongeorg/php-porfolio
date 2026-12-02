import { cookies } from "next/headers";
import { createApiClient } from "@portfolio/api-client";
import { API_URL } from "./env";

export const api = createApiClient(API_URL);

export async function cookieHeader(): Promise<string> {
  const store = await cookies();
  return store
    .getAll()
    .map(({ name, value }) => `${name}=${value}`)
    .join("; ");
}

export async function backendFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  const cookie = await cookieHeader();
  if (cookie) headers.set("cookie", cookie);
  return fetch(`${API_URL}${path}`, { ...init, headers, cache: "no-store" });
}
