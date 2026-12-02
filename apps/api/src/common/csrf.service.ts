import { createHmac, timingSafeEqual } from "node:crypto";
import { Injectable } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import { JWT_SECRET } from "../config";
import { SessionService } from "./session.service";

function sign(sessionId: string): string {
  return createHmac("sha256", JWT_SECRET).update(sessionId).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

@Injectable()
export class CsrfService {
  constructor(private readonly sessions: SessionService) {}

  token(request: FastifyRequest): string {
    const sessionId = this.sessions.sessionId(request);
    return `${sessionId}.${sign(sessionId)}`;
  }

  verify(request: FastifyRequest, candidate: string | File | null | undefined): boolean {
    const header = request.headers["x-csrf-token"];
    const value = typeof candidate === "string" && candidate ? candidate : typeof header === "string" ? header : "";
    if (!value) return false;
    const index = value.lastIndexOf(".");
    if (index <= 0) return false;
    const sessionId = value.slice(0, index);
    const signature = value.slice(index + 1);
    if (sessionId !== this.sessions.sessionId(request)) return false;
    return safeEqual(sign(sessionId), signature);
  }
}
