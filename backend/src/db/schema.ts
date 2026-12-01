import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const now = sql`CURRENT_TIMESTAMP`;

export const admins = sqliteTable("admins", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at").notNull().default(now),
});

export const projects = sqliteTable(
  "projects",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    url: text("url").notNull().default(""),
    repoUrl: text("repo_url").notNull().default(""),
    image: text("image").notNull().default(""),
    tags: text("tags").notNull().default(""),
    featured: integer("featured").notNull().default(0),
    isActive: integer("is_active").notNull().default(1),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: text("created_at").notNull().default(now),
    updatedAt: text("updated_at").notNull().default(now),
  },
  (table) => [
    index("idx_projects_active").on(table.isActive),
    index("idx_projects_featured").on(table.featured),
  ],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const activityLog = sqliteTable(
  "activity_log",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    actor: text("actor").notNull().default(""),
    action: text("action").notNull(),
    entity: text("entity").notNull().default(""),
    entityId: integer("entity_id"),
    details: text("details").notNull().default(""),
    createdAt: text("created_at").notNull().default(now),
  },
  (table) => [index("idx_activity_created").on(table.createdAt)],
);

export type AdminRow = typeof admins.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type SettingRow = typeof settings.$inferSelect;
export type ActivityRow = typeof activityLog.$inferSelect;
