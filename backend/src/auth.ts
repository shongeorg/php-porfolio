import { SESSION_COOKIE } from "./config";
import { createToken, verifyToken, type JwtPayload } from "./jwt";
import { findAdminById } from "./models/admin";
import type { AdminRow } from "./db/schema";

export function readCookie(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    if (part.slice(0, index).trim() !== name) continue;
    return decodeURIComponent(part.slice(index + 1).trim());
  }
  return null;
}

export function bearerToken(request: Request, bearer?: string | null): string | null {
  if (bearer) return bearer;
  const header = request.headers.get("authorization");
  if (!header?.toLowerCase().startsWith("bearer ")) return null;
  return header.slice(7).trim() || null;
}

export function sessionPayload(request: Request, bearer?: string | null): JwtPayload | null {
  const token = bearerToken(request, bearer) ?? readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  return verifyToken(token);
}

export function sessionId(request: Request, bearer?: string | null): string {
  return sessionPayload(request, bearer)?.jti ?? "guest";
}

export function currentAdmin(request: Request, bearer?: string | null): AdminRow | null {
  const payload = sessionPayload(request, bearer);
  if (!payload) return null;
  return findAdminById(payload.sub);
}

export function sessionToken(admin: AdminRow): string {
  return createToken(admin);
}
