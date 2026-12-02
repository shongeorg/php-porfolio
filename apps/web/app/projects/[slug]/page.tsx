import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ProjectDetailResponse } from "@portfolio/contracts";
import { ApiError } from "@portfolio/api-client";
import { Icon, ProjectCard } from "@portfolio/ui";
import { formatDate, safeHref, splitParagraphs } from "@portfolio/utils";
import { api } from "@/lib/server-api";
import { pageMetadata } from "@/lib/seo";

type Params = Promise<{ slug: string }>;

async function loadProject(slug: string): Promise<ProjectDetailResponse | null> {
  try {
    return await api.project(slug);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const payload = await loadProject(slug);
  if (!payload) return pageMetadata({ title: "Проєкт не знайдено", path: `/projects/${slug}`, noindex: true });
  return pageMetadata({
    title: payload.data.title,
    description: payload.data.description,
    path: `/projects/${payload.data.slug}`,
    ogType: "article",
  });
}

export default async function ProjectPage({ params }: { params: Params }) {
  const { slug } = await params;
  const payload = await loadProject(slug);
  if (!payload) notFound();

  const project = payload.data;
  const related = payload.related;
  const paragraphs = splitParagraphs(project.description);

  return (
    <>
      <article className="project-detail">
        <nav className="breadcrumbs" aria-label="Навігаційний ланцюжок">
          <a href="/">Головна</a>
          <span aria-hidden="true">/</span>
          <a href="/projects">Проєкти</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{project.title}</span>
        </nav>
        <header className="project-detail__head">
          <div>
            <p className="eyebrow">{project.featured ? "Вибірковий проєкт" : "Проєкт"}</p>
            <h1>{project.title}</h1>
            <p className="project-detail__meta">Оновлено {formatDate(project.updated_at)}</p>
          </div>
          <div className="project-detail__actions">
            {project.url ? (
              <a
                className="button"
                href={safeHref(project.url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Демо <Icon name="external" />
              </a>
            ) : null}
            {project.repo_url ? (
              <a
                className="button button--ghost"
                href={safeHref(project.repo_url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="github" /> Код
              </a>
            ) : null}
          </div>
        </header>
        {project.image ? (
          <div className="project-detail__media">
            <img
              src={safeHref(project.image, "")}
              alt={project.title}
              width={1200}
              height={675}
            />
          </div>
        ) : null}
        <div className="project-detail__grid">
          <div className="prose">
            {paragraphs.length ? (
              paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p>Опис ще не додано.</p>
            )}
          </div>
          <aside className="project-aside">
            {project.tags.length ? (
              <div>
                <h2>Технології</h2>
                <ul className="tag-list">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            <dl className="meta-list">
              <div>
                <dt>Створено</dt>
                <dd>{formatDate(project.created_at)}</dd>
              </div>
              <div>
                <dt>Оновлено</dt>
                <dd>{formatDate(project.updated_at)}</dd>
              </div>
              <div>
                <dt>Статус</dt>
                <dd>{project.is_active ? "Активний" : "Чернетка"}</dd>
              </div>
            </dl>
            <a className="text-link" href="/projects">
              ← Усі проєкти
            </a>
          </aside>
        </div>
      </article>

      {related.length ? (
        <section className="section" aria-labelledby="related-title">
          <div className="section__head">
            <div>
              <p className="eyebrow">Далі</p>
              <h2 id="related-title">Схожі проєкти</h2>
            </div>
          </div>
          <div className="project-grid">
            {related.map((item) => (
              <ProjectCard key={item.id} project={item} />
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
