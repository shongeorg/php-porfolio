import { Injectable } from "@nestjs/common";
import type { PageResult, ProjectInput as ContractsProjectInput, Project as ProjectDto, AdminProject } from "@portfolio/contracts";
import { PrismaService } from "../prisma/prisma.service";
import { splitTags } from "../common/helpers";
import type { Project as ProjectRow } from "../generated/prisma/client";
import { Prisma } from "../generated/prisma/client";

export type ProjectListOptions = {
  page?: number;
  perPage?: number;
  search?: string;
  tag?: string;
  activeOnly?: boolean;
  featuredOnly?: boolean;
  order?: "manual" | "newest";
};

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

const nowSql = (): string => new Date().toISOString().replace("T", " ").slice(0, 19);

export function serializeProject(project: ProjectRow): ProjectDto {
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

export function serializeAdminProject(project: ProjectRow): AdminProject {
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

export function pageMeta<T>(result: PageResult<T>): {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
} {
  return {
    page: result.page,
    perPage: result.perPage,
    total: result.total,
    totalPages: result.totalPages,
    hasPrev: result.page > 1,
    hasNext: result.page < result.totalPages,
  };
}

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  private async buildWhere(options: ProjectListOptions): Promise<Prisma.ProjectWhereInput> {
    const where: Prisma.ProjectWhereInput = {};
    const and: Prisma.ProjectWhereInput[] = [];

    if (options.activeOnly) and.push({ isActive: 1 });
    if (options.featuredOnly) and.push({ featured: 1 });

    const search = options.search?.trim();
    if (search) {
      and.push({
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
          { tags: { contains: search } },
        ],
      });
    }

    const tag = options.tag?.trim();
    if (tag) {
      const rows = await this.prisma.$queryRaw<Array<{ id: number }>>(
        Prisma.sql`SELECT id FROM projects WHERE (',' || REPLACE(tags, ', ', ',') || ',') LIKE ${`%,${tag},%`}`,
      );
      and.push({ id: { in: rows.map((row) => row.id) } });
    }

    if (and.length === 1) return and[0] ?? where;
    if (and.length > 1) where.AND = and;
    return where;
  }

  async list(options: ProjectListOptions = {}): Promise<PageResult<ProjectRow>> {
    const perPage = Math.min(48, Math.max(1, options.perPage ?? 9));
    const page = Math.max(1, options.page ?? 1);
    const where = await this.buildWhere(options);

    const total = await this.prisma.project.count({ where });
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    const safePage = Math.min(page, totalPages);

    const orderBy: Prisma.ProjectOrderByWithRelationInput[] =
      options.order === "newest"
        ? [{ createdAt: "desc" }, { id: "desc" }]
        : [{ sortOrder: "asc" }, { id: "desc" }];

    const items = await this.prisma.project.findMany({
      where,
      orderBy,
      skip: (safePage - 1) * perPage,
      take: perPage,
    });

    return { items, page: safePage, perPage, total, totalPages };
  }

  async get(id: number): Promise<ProjectRow | null> {
    return this.prisma.project.findUnique({ where: { id } });
  }

  async getBySlug(slug: string): Promise<ProjectRow | null> {
    return this.prisma.project.findUnique({ where: { slug } });
  }

  async slugTaken(slug: string, excludeId?: number): Promise<boolean> {
    const row = await this.prisma.project.findFirst({
      where: excludeId ? { slug, id: { not: excludeId } } : { slug },
      select: { id: true },
    });
    return row !== null;
  }

  async uniqueSlug(base: string, excludeId?: number): Promise<string> {
    let candidate = base;
    let counter = 2;
    while (await this.slugTaken(candidate, excludeId)) {
      candidate = `${base}-${counter}`;
      counter += 1;
    }
    return candidate;
  }

  async create(input: ProjectInput): Promise<ProjectRow> {
    return this.prisma.project.create({ data: input });
  }

  async update(id: number, input: ProjectInput): Promise<ProjectRow | null> {
    const exists = await this.prisma.project.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return null;
    return this.prisma.project.update({ where: { id }, data: { ...input, updatedAt: nowSql() } });
  }

  async delete(id: number): Promise<ProjectRow | null> {
    const exists = await this.prisma.project.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return null;
    return this.prisma.project.delete({ where: { id } });
  }

  async stats(): Promise<{ total: number; active: number; featured: number }> {
    const result = await this.prisma.project.aggregate({
      _count: { _all: true },
      _sum: { isActive: true, featured: true },
    });
    return {
      total: result._count._all,
      active: result._sum.isActive ?? 0,
      featured: result._sum.featured ?? 0,
    };
  }

  async tags(): Promise<string[]> {
    const rows = await this.prisma.project.findMany({
      where: { isActive: 1 },
      select: { tags: true },
    });
    const unique = new Set<string>();
    for (const row of rows) {
      for (const tag of splitTags(row.tags)) unique.add(tag);
    }
    return [...unique].sort((a, b) => a.localeCompare(b, "uk"));
  }

  toInput(
    values: Record<string, unknown>,
    data: ContractsProjectInput,
    slug: string,
  ): ProjectInput {
    return {
      title: data.title,
      slug,
      description: data.description,
      url: data.url,
      repoUrl: data.repoUrl,
      image: String(values.image ?? ""),
      tags: String(values.tags ?? ""),
      featured: values.featured ? 1 : 0,
      isActive: values.is_active ? 1 : 0,
      sortOrder: data.sortOrder,
    };
  }
}
