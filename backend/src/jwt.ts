import { JWT_SECRET, SESSION_TTL } from "./config";

export type JwtPayload = {
  sub: number;
  username: string;
  jti: string;
  iat: number;
  exp: number;
};

type JwtHeader = {
  alg: "HS256";
  typ: "JWT";
};

const HEADER: JwtHeader = { alg: "HS256", typ: "JWT" };
const encoder = new TextEncoder();
const decoder = new TextDecoder();

function encode(value: unknown): string {
  return encoder.encode(JSON.stringify(value)).toBase64({ alphabet: "base64url", omitPadding: true });
}

function decode<T>(value: string): T | null {
  try {
    return JSON.parse(decoder.decode(Uint8Array.fromBase64(value, { alphabet: "base64url" }))) as T;
  } catch {
    return null;
  }
}

function signature(input: string): string {
  const hasher = new Bun.CryptoHasher("sha256", JWT_SECRET);
  hasher.update(input);
  return hasher.digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let index = 0; index < a.length; index += 1) {
    diff |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return diff === 0;
}

export function createToken(admin: { id: number; username: string }): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: JwtPayload = {
    sub: admin.id,
    username: admin.username,
    jti: Bun.randomUUIDv7(),
    iat: now,
    exp: now + SESSION_TTL,
  };
  const unsigned = `${encode(HEADER)}.${encode(payload)}`;
  return `${unsigned}.${signature(unsigned)}`;
}

export function verifyToken(token: string | undefined | null): JwtPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, payload, received] = parts;
  if (!header || !payload || !received) return null;

  const parsedHeader = decode<JwtHeader>(header);
  const parsedPayload = decode<JwtPayload>(payload);
  if (!parsedHeader || !parsedPayload) return null;
  if (parsedHeader.alg !== "HS256" || parsedHeader.typ !== "JWT") return null;
  if (!safeEqual(signature(`${header}.${payload}`), received)) return null;
  if (!Number.isFinite(parsedPayload.exp) || parsedPayload.exp <= Math.floor(Date.now() / 1000)) return null;

  return parsedPayload;
}
