import { db } from "../db";
import type { ActivityRow, PageResult } from "../types";

export function logActivity(
  actor: string,
  action: string,
  entity = "",
  entityId: number | null = null,
  details = "",
): void {
  db.query(
    "INSERT INTO activity_log (actor, action, entity, entity_id, details) VALUES (?, ?, ?, ?, ?)",
  ).run(actor, action, entity, entityId, details);
}

export function listActivity(page: number, perPage: number): PageResult<ActivityRow> {
  const total = (db.query("SELECT COUNT(*) AS count FROM activity_log").get() as { count: number }).count;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const items = db
    .query("SELECT * FROM activity_log ORDER BY id DESC LIMIT ? OFFSET ?")
    .all(perPage, (safePage - 1) * perPage) as ActivityRow[];
  return { items, page: safePage, perPage, total, totalPages };
}

export function recentActivity(limit: number): ActivityRow[] {
  return db.query("SELECT * FROM activity_log ORDER BY id DESC LIMIT ?").all(limit) as ActivityRow[];
}
