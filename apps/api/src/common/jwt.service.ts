import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { JWT_SECRET, SESSION_TTL } from "../config";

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

function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function decode<T>(value: string): T | null {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

@Injectable()
export class JwtService {
  signature(input: string): string {
    return createHmac("sha256", JWT_SECRET).update(input).digest("base64url");
  }

  createToken(admin: { id: number; username: string }): string {
    const now = Math.floor(Date.now() / 1000);
    const payload: JwtPayload = {
      sub: admin.id,
      username: admin.username,
      jti: randomUUID(),
      iat: now,
      exp: now + SESSION_TTL,
    };
    const unsigned = `${encode(HEADER)}.${encode(payload)}`;
    return `${unsigned}.${this.signature(unsigned)}`;
  }

  verifyToken(token: string | undefined | null): JwtPayload | null {
    if (!token) return null;
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, payload, received] = parts;
    if (!header || !payload || !received) return null;

    const parsedHeader = decode<JwtHeader>(header);
    const parsedPayload = decode<JwtPayload>(payload);
    if (!parsedHeader || !parsedPayload) return null;
    if (parsedHeader.alg !== "HS256" || parsedHeader.typ !== "JWT") return null;
    if (!safeEqual(this.signature(`${header}.${payload}`), received)) return null;
    if (!Number.isFinite(parsedPayload.exp) || parsedPayload.exp <= Math.floor(Date.now() / 1000)) return null;

    return parsedPayload;
  }
}
