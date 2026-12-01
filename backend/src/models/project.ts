import { and, asc, count, desc, eq, like, or, sql, type SQL } from "drizzle-orm";
import { db } from "../db/client";
import { projects, type ProjectRow } from "../db/schema";
import { splitTags } from "../helpers";
import type { PageResult } from "../types";

export type ProjectInput = {
  title: string;
  slug: string;
  description: string;
  url: string;
  repoUrl: string;
  image: string;
  tags: string;
  featured: number;
  isActive: number;
  sortOrder: number;
};

export type ProjectListOptions = {
  page?: number;
  perPage?: number;
  search?: string;
  tag?: string;
  activeOnly?: boolean;
  featuredOnly?: boolean;
  order?: "manual" | "newest";
};

function buildWhere(options: ProjectListOptions): SQL | undefined {
  const parts: SQL[] = [];

  if (options.activeOnly) parts.push(eq(projects.isActive, 1));
  if (options.featuredOnly) parts.push(eq(projects.featured, 1));

  const search = options.search?.trim();
  if (search) {
    const pattern = `%${search}%`;
    const clause = or(
      like(projects.title, pattern),
      like(projects.description, pattern),
      like(projects.tags, pattern),
    );
    if (clause) parts.push(clause);
  }

  const tag = options.tag?.trim();
  if (tag) {
    parts.push(sql`(',' || REPLACE(${projects.tags}, ', ', ',') || ',') LIKE ${`%,${tag},%`}`);
  }

  if (!parts.length) return undefined;
  return parts.length === 1 ? parts[0] : and(...parts);
}

export function listProjects(options: ProjectListOptions = {}): PageResult<ProjectRow> {
  const perPage = Math.min(48, Math.max(1, options.perPage ?? 9));
  const page = Math.max(1, options.page ?? 1);
  const where = buildWhere(options);

  const [totalRow] = db.select({ value: count() }).from(projects).where(where).all();
  const total = totalRow?.value ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);

  const order =
    options.order === "newest"
      ? [desc(projects.createdAt), desc(projects.id)]
      : [asc(projects.sortOrder), desc(projects.id)];

  const items = db
    .select()
    .from(projects)
    .where(where)
    .orderBy(...order)
    .limit(perPage)
    .offset((safePage - 1) * perPage)
    .all();

  return { items, page: safePage, perPage, total, totalPages };
}

export function getProject(id: number): ProjectRow | null {
  return db.select().from(projects).where(eq(projects.id, id)).get() ?? null;
}

export function getProjectBySlug(slug: string): ProjectRow | null {
  return db.select().from(projects).where(eq(projects.slug, slug)).get() ?? null;
}

export function slugTaken(slug: string, excludeId?: number): boolean {
  const where = excludeId ? and(eq(projects.slug, slug), sql`${projects.id} <> ${excludeId}`) : eq(projects.slug, slug);
  const row = db.select({ id: projects.id }).from(projects).where(where).get();
  return row !== undefined;
}

export function uniqueSlug(base: string, excludeId?: number): string {
  let candidate = base;
  let counter = 2;
  while (slugTaken(candidate, excludeId)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  return candidate;
}

export function createProject(input: ProjectInput): ProjectRow {
  return db.insert(projects).values(input).returning().get();
}

export function updateProject(id: number, input: ProjectInput): ProjectRow | null {
  return (
    db
      .update(projects)
      .set({ ...input, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(projects.id, id))
      .returning()
      .get() ?? null
  );
}

export function deleteProject(id: number): ProjectRow | null {
  return db.delete(projects).where(eq(projects.id, id)).returning().get() ?? null;
}

export function projectStats(): { total: number; active: number; featured: number } {
  const [row] = db
    .select({
      total: count(),
      active: sql<number>`COALESCE(SUM(${projects.isActive}), 0)`,
      featured: sql<number>`COALESCE(SUM(${projects.featured}), 0)`,
    })
    .from(projects)
    .all();
  return { total: row?.total ?? 0, active: row?.active ?? 0, featured: row?.featured ?? 0 };
}

export function projectTags(): string[] {
  const rows = db.select({ tags: projects.tags }).from(projects).where(eq(projects.isActive, 1)).all();
  const unique = new Set<string>();
  for (const row of rows) {
    for (const tag of splitTags(row.tags)) unique.add(tag);
  }
  return [...unique].sort((a, b) => a.localeCompare(b, "uk"));
}
