import { db } from "../db";
import { splitTags } from "../helpers";
import type { PageResult, ProjectRow } from "../types";

export type ProjectInput = {
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: number;
  is_active: number;
  sort_order: number;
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

function buildWhere(options: ProjectListOptions): { clause: string; params: Array<string | number> } {
  const parts: string[] = [];
  const params: Array<string | number> = [];

  if (options.activeOnly) parts.push("is_active = 1");
  if (options.featuredOnly) parts.push("featured = 1");

  const search = options.search?.trim();
  if (search) {
    parts.push("(title LIKE ? OR description LIKE ? OR tags LIKE ?)");
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
  }

  const tag = options.tag?.trim();
  if (tag) {
    parts.push("(',' || REPLACE(tags, ', ', ',') || ',') LIKE ?");
    params.push(`%,${tag},%`);
  }

  return { clause: parts.length ? `WHERE ${parts.join(" AND ")}` : "", params };
}

export function listProjects(options: ProjectListOptions = {}): PageResult<ProjectRow> {
  const perPage = Math.min(48, Math.max(1, options.perPage ?? 9));
  const page = Math.max(1, options.page ?? 1);
  const { clause, params } = buildWhere(options);

  const total = (
    db.query(`SELECT COUNT(*) AS count FROM projects ${clause}`).get(...params) as { count: number }
  ).count;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(page, totalPages);

  const order = options.order === "newest" ? "created_at DESC, id DESC" : "sort_order ASC, id DESC";
  const items = db
    .query(`SELECT * FROM projects ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...params, perPage, (safePage - 1) * perPage) as ProjectRow[];

  return { items, page: safePage, perPage, total, totalPages };
}

export function getProject(id: number): ProjectRow | null {
  return db.query("SELECT * FROM projects WHERE id = ?").get(id) as ProjectRow | null;
}

export function getProjectBySlug(slug: string): ProjectRow | null {
  return db.query("SELECT * FROM projects WHERE slug = ?").get(slug) as ProjectRow | null;
}

export function slugTaken(slug: string, excludeId?: number): boolean {
  const row = excludeId
    ? (db.query("SELECT id FROM projects WHERE slug = ? AND id <> ?").get(slug, excludeId) as { id: number } | null)
    : (db.query("SELECT id FROM projects WHERE slug = ?").get(slug) as { id: number } | null);
  return row !== null;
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
  return db
    .query(
      `INSERT INTO projects (title, slug, description, url, repo_url, image, tags, featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING *`,
    )
    .get(
      input.title,
      input.slug,
      input.description,
      input.url,
      input.repo_url,
      input.image,
      input.tags,
      input.featured,
      input.is_active,
      input.sort_order,
    ) as ProjectRow;
}

export function updateProject(id: number, input: ProjectInput): ProjectRow | null {
  return db
    .query(
      `UPDATE projects
       SET title = ?, slug = ?, description = ?, url = ?, repo_url = ?, image = ?, tags = ?,
           featured = ?, is_active = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ? RETURNING *`,
    )
    .get(
      input.title,
      input.slug,
      input.description,
      input.url,
      input.repo_url,
      input.image,
      input.tags,
      input.featured,
      input.is_active,
      input.sort_order,
      id,
    ) as ProjectRow | null;
}

export function deleteProject(id: number): ProjectRow | null {
  return db.query("DELETE FROM projects WHERE id = ? RETURNING *").get(id) as ProjectRow | null;
}

export function projectStats(): { total: number; active: number; featured: number } {
  const row = db
    .query(
      `SELECT COUNT(*) AS total,
              COALESCE(SUM(is_active), 0) AS active,
              COALESCE(SUM(featured), 0) AS featured
       FROM projects`,
    )
    .get() as { total: number; active: number; featured: number };
  return row;
}

export function projectTags(): string[] {
  const rows = db.query("SELECT tags FROM projects WHERE is_active = 1").all() as Array<{ tags: string }>;
  const unique = new Set<string>();
  for (const row of rows) {
    for (const tag of splitTags(row.tags)) unique.add(tag);
  }
  return [...unique].sort((a, b) => a.localeCompare(b, "uk"));
}
