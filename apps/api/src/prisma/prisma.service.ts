import { Injectable, type OnModuleDestroy } from "@nestjs/common";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { DB_PATH } from "../config";
import { PrismaClient } from "../generated/prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor() {
    super({ adapter: new PrismaBetterSqlite3({ url: `file:${DB_PATH}` }) });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
