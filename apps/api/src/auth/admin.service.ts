import { Injectable, type OnModuleInit } from "@nestjs/common";
import { hash, verify } from "@node-rs/argon2";
import { ADMIN_PASSWORD, ADMIN_USERNAME } from "../config";
import { PrismaService } from "../prisma/prisma.service";
import type { Admin } from "../generated/prisma/client";

@Injectable()
export class AdminService implements OnModuleInit {
  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    const count = await this.prisma.admin.count();
    if (count > 0) return;
    const passwordHash = await hash(ADMIN_PASSWORD, { algorithm: 2 });
    await this.prisma.admin.create({ data: { username: ADMIN_USERNAME, passwordHash } });
  }

  async findById(id: number): Promise<Admin | null> {
    return this.prisma.admin.findUnique({ where: { id } });
  }

  async findByUsername(username: string): Promise<Admin | null> {
    return this.prisma.admin.findUnique({ where: { username } });
  }

  async checkCredentials(username: string, password: string): Promise<Admin | null> {
    const admin = await this.findByUsername(username);
    if (!admin) return null;
    try {
      const valid = await verify(admin.passwordHash, password);
      return valid ? admin : null;
    } catch {
      return null;
    }
  }
}
