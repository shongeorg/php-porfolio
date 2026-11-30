import type { BunRequest } from "bun";
import { SESSION_COOKIE, SESSION_TTL } from "./config";
import { redirect } from "./helpers";
import { createToken, verifyToken, type JwtPayload } from "./jwt";
import { findAdminById } from "./models/admin";
import type { AdminRow } from "./types";

export function sessionPayload(req: BunRequest): JwtPayload | null {
  return verifyToken(req.cookies.get(SESSION_COOKIE));
}

export function sessionId(req: BunRequest): string {
  return sessionPayload(req)?.jti ?? "guest";
}

export function currentAdmin(req: BunRequest): AdminRow | null {
  const payload = sessionPayload(req);
  if (!payload) return null;
  return findAdminById(payload.sub);
}

export function startSession(req: BunRequest, admin: AdminRow): void {
  req.cookies.set(SESSION_COOKIE, createToken(admin), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL,
  });
}

export function endSession(req: BunRequest): void {
  req.cookies.delete(SESSION_COOKIE, { path: "/" });
}

export function requireAdmin(req: BunRequest): AdminRow | Response {
  const admin = currentAdmin(req);
  if (!admin) {
    const url = new URL(req.url);
    return redirect(`/admin/login?next=${encodeURIComponent(url.pathname + url.search)}`);
  }
  return admin;
}
