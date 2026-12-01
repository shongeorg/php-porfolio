import { sessionId } from "./auth";
import { JWT_SECRET } from "./config";

export function csrfToken(request: Request, bearer?: string | null): string {
  return Bun.CSRF.generate(JWT_SECRET, { sessionId: sessionId(request, bearer) });
}

export function csrfVerify(
  request: Request,
  token: string | File | null | undefined,
  bearer?: string | null,
): boolean {
  const header = request.headers.get("x-csrf-token");
  const candidate = typeof token === "string" && token ? token : header;
  if (!candidate) return false;
  return Bun.CSRF.verify(candidate, { secret: JWT_SECRET, sessionId: sessionId(request, bearer) });
}
