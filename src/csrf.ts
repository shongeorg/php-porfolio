import type { BunRequest } from "bun";
import { sessionId } from "./auth";
import { JWT_SECRET } from "./config";

export function csrfToken(req: BunRequest): string {
  return Bun.CSRF.generate(JWT_SECRET, { sessionId: sessionId(req) });
}

export function csrfField(req: BunRequest): string {
  return `<input type="hidden" name="_csrf" value="${csrfToken(req)}">`;
}

export function csrfVerify(req: BunRequest, token: FormDataEntryValue | null): boolean {
  if (typeof token !== "string" || !token) return false;
  return Bun.CSRF.verify(token, { secret: JWT_SECRET, sessionId: sessionId(req) });
}
