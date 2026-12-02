import { Injectable } from "@nestjs/common";
import type { Activity, PageResult } from "@portfolio/contracts";
import { PrismaService } from "../prisma/prisma.service";
import type { ActivityLog } from "../generated/prisma/client";

export function serializeActivity(activity: ActivityLog): Activity {
  return {
    id: activity.id,
    actor: activity.actor,
    action: activity.action,
    entity: activity.entity,
    entity_id: activity.entityId,
    details: activity.details,
    created_at: activity.createdAt,
  };
}

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async log(
    actor: string,
    action: string,
    entity = "",
    entityId: number | null = null,
    details = "",
  ): Promise<void> {
    await this.prisma.activityLog.create({ data: { actor, action, entity, entityId, details } });
  }

  async list(page: number, perPage: number): Promise<PageResult<ActivityLog>> {
    const total = await this.prisma.activityLog.count();
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const items = await this.prisma.activityLog.findMany({
      orderBy: { id: "desc" },
      skip: (safePage - 1) * perPage,
      take: perPage,
    });
    return { items, page: safePage, perPage, total, totalPages };
  }

  async recent(limit: number): Promise<ActivityLog[]> {
    return this.prisma.activityLog.findMany({ orderBy: { id: "desc" }, take: limit });
  }
}
