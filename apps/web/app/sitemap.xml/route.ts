import { API_URL } from "@/lib/env";

type Project = { slug: string; updated_at: string };
type ListResponse = { data: Project[]; meta: { totalPages: number } };

function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

async function collectProjects(): Promise<Project[]> {
  const all: Project[] = [];
  let page = 1;
  while (true) {
    const response = await fetch(`${API_URL}/api/projects?page=${page}&perPage=48`, { cache: "no-store" });
    if (!response.ok) break;
    const result = (await response.json()) as ListResponse;
    all.push(...result.data);
    if (page >= result.meta.totalPages) break;
    page += 1;
  }
  return all;
}

export async function GET(request: Request): Promise<Response> {
  const origin = new URL(request.url).origin;
  const projects = await collectProjects();
  const staticPages = [
    { path: "/", priority: "1.0" },
    { path: "/projects", priority: "0.9" },
    { path: "/github", priority: "0.7" },
    { path: "/about", priority: "0.7" },
  ];
  const urls = [
    ...staticPages.map(
      (item) =>
        `<url><loc>${escapeXml(new URL(item.path, origin).toString())}</loc><priority>${item.priority}</priority></url>`,
    ),
    ...projects.map(
      (project) =>
        `<url><loc>${escapeXml(new URL(`/projects/${project.slug}`, origin).toString())}</loc><lastmod>${escapeXml(project.updated_at.slice(0, 10))}</lastmod><priority>0.8</priority></url>`,
    ),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  return new Response(body, {
    headers: { "content-type": "application/xml; charset=utf-8" },
  });
}
