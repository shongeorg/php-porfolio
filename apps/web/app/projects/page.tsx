import type { Metadata } from "next";
import { EmptyState, Icon, Pagination, ProjectCard } from "@portfolio/ui";
import { queryString } from "@portfolio/utils";
import { api, cookieHeader } from "@/lib/server-api";
import { pageMetadata } from "@/lib/seo";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function value(input: string | string[] | undefined): string {
  return typeof input === "string" ? input.trim() : "";
}

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "Проєкти",
    description: "Список проєктів із пошуком, фільтрами та пагінацією.",
    path: "/projects",
  });
}

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = value(params.search);
  const tag = value(params.tag);
  const page = value(params.page) || "1";
  const cookie = await cookieHeader();

  const result = await api.projects({ page, perPage: 9, search, tag }, cookie);
  const meta = result.meta;
  const paginationParams = {
    ...(search ? { search } : {}),
    ...(tag ? { tag } : {}),
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Портфоліо</p>
          <h1>Проєкти</h1>
          <p className="page-head__lead">
            Усього {meta.total} проєктів. Пошук, фільтри за технологіями та пагінація — усе на
            сервері.
          </p>
        </div>
        <div className="page-head__side">
          <a className="button button--ghost" href="/api/projects?page=1&perPage=9">
            JSON API <Icon name="external" />
          </a>
        </div>
      </div>

      <div className="toolbar">
        <form className="search" action="/projects" method="get" role="search">
          <label className="visually-hidden" htmlFor="project-search">
            Пошук проєктів
          </label>
          <span className="search__icon">
            <Icon name="search" />
          </span>
          <input
            id="project-search"
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Пошук за назвою або описом"
          />
          {tag ? <input type="hidden" name="tag" value={tag} /> : null}
          <button className="button button--small" type="submit">
            Знайти
          </button>
        </form>
        {search || tag ? (
          <a className="text-link text-link--muted" href="/projects">
            Скинути фільтри
          </a>
        ) : null}
      </div>

      {result.tags.length ? (
        <div className="chip-row" aria-label="Фільтр за технологіями">
          {result.tags.map((item) => (
            <a
              key={item}
              className={tag === item ? "chip chip--active" : "chip"}
              href={`/projects${queryString({ tag: item, search })}`}
            >
              {item}
            </a>
          ))}
        </div>
      ) : null}

      {result.data.length ? (
        <>
          <div className="project-grid">
            {result.data.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
          <Pagination
            page={meta.page}
            perPage={meta.perPage}
            total={meta.total}
            totalPages={meta.totalPages}
            basePath="/projects"
            params={paginationParams}
          />
        </>
      ) : (
        <EmptyState title="Нічого не знайдено" text="Спробуй інший запит або скинь фільтри.">
          <a className="button button--ghost" href="/projects">
            Усі проєкти
          </a>
        </EmptyState>
      )}
    </>
  );
}
