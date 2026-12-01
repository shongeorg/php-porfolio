import { count, desc } from "drizzle-orm";
import { db } from "../db/client";
import { activityLog, type ActivityRow } from "../db/schema";
import type { PageResult } from "../types";

export function logActivity(
  actor: string,
  action: string,
  entity = "",
  entityId: number | null = null,
  details = "",
): void {
  db.insert(activityLog).values({ actor, action, entity, entityId, details }).run();
}

export function listActivity(page: number, perPage: number): PageResult<ActivityRow> {
  const [totalRow] = db.select({ value: count() }).from(activityLog).all();
  const total = totalRow?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const items = db
    .select()
    .from(activityLog)
    .orderBy(desc(activityLog.id))
    .limit(perPage)
    .offset((safePage - 1) * perPage)
    .all();
  return { items, page: safePage, perPage, total, totalPages };
}

export function recentActivity(limit: number): ActivityRow[] {
  return db.select().from(activityLog).orderBy(desc(activityLog.id)).limit(limit).all();
}
