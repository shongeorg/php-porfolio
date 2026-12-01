import type { ActivityRow, ProjectRow } from "../db/schema";
import { splitTags } from "../helpers";
import type { PageResult } from "../types";

export function serializeProject(project: ProjectRow): Record<string, unknown> {
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url || null,
    repo_url: project.repoUrl || null,
    image: project.image || null,
    tags: splitTags(project.tags),
    featured: project.featured === 1,
    is_active: project.isActive === 1,
    sort_order: project.sortOrder,
    created_at: project.createdAt,
    updated_at: project.updatedAt,
  };
}

export function serializeAdminProject(project: ProjectRow): Record<string, unknown> {
  return {
    id: project.id,
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url,
    repo_url: project.repoUrl,
    image: project.image,
    tags: project.tags,
    featured: project.featured === 1,
    is_active: project.isActive === 1,
    sort_order: project.sortOrder,
    created_at: project.createdAt,
    updated_at: project.updatedAt,
  };
}

export function serializeActivity(activity: ActivityRow): Record<string, unknown> {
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

export function pageMeta<T>(result: PageResult<T>): Record<string, unknown> {
  return {
    page: result.page,
    perPage: result.perPage,
    total: result.total,
    totalPages: result.totalPages,
    hasPrev: result.page > 1,
    hasNext: result.page < result.totalPages,
  };
}
