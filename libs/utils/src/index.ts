import type { AdminProject, ProjectFormValues } from "@portfolio/contracts";

export function formatDate(value: string): string {
  const date = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("uk-UA", { day: "numeric", month: "long", year: "numeric" }).format(date);
}

export function formatDateTime(value: string): string {
  const date = new Date(value.includes("T") ? value : `${value.replace(" ", "T")}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("uk-UA", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function compactNumber(value: number): string {
  return new Intl.NumberFormat("uk-UA", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function stripTags(value: string, max = 160): string {
  const text = value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function safeHref(value: string, fallback = "#"): string {
  const trimmed = value.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}

export function queryString(params: Record<string, string | number | null | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === null || value === undefined || value === "") continue;
    search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
}

export function splitParagraphs(value: string): string[] {
  return value
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function safePath(value: string, fallback = "/"): string {
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function emptyProjectValues(): ProjectFormValues {
  return {
    title: "",
    slug: "",
    description: "",
    url: "",
    repo_url: "",
    image: "",
    tags: "",
    featured: false,
    is_active: true,
    sort_order: 0,
  };
}

export function adminProjectToValues(project: AdminProject): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url,
    repo_url: project.repo_url,
    image: project.image,
    tags: project.tags,
    featured: project.featured,
    is_active: project.is_active,
    sort_order: project.sort_order,
  };
}
