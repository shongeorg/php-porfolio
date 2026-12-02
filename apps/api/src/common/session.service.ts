import { Injectable } from "@nestjs/common";
import type { FastifyRequest } from "fastify";
import { SESSION_COOKIE } from "../config";
import { JwtService, type JwtPayload } from "./jwt.service";

@Injectable()
export class SessionService {
  constructor(private readonly jwt: JwtService) {}

  private tokenFromRequest(request: FastifyRequest): string | null {
    const header = request.headers.authorization;
    if (header?.toLowerCase().startsWith("bearer ")) {
      const bearer = header.slice(7).trim();
      if (bearer) return bearer;
    }
    return request.cookies?.[SESSION_COOKIE] ?? null;
  }

  payload(request: FastifyRequest): JwtPayload | null {
    return this.jwt.verifyToken(this.tokenFromRequest(request));
  }

  sessionId(request: FastifyRequest): string {
    return this.payload(request)?.jti ?? "guest";
  }

  async currentAdmin(request: FastifyRequest): Promise<{ id: number; username: string } | null> {
    const payload = this.payload(request);
    if (!payload) return null;
    return { id: payload.sub, username: payload.username };
  }
}
