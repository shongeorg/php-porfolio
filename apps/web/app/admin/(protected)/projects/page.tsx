import type { Metadata } from "next";
import { DeleteDialog, EmptyState, Icon, Pagination } from "@portfolio/ui";
import { formatDateTime } from "@portfolio/utils";
import { api, cookieHeader } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";
import { deleteProjectAction } from "@/app/actions";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Проєкти в адмінці", path: "/admin/projects", noindex: true });
}

export default async function AdminProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = typeof params.search === "string" ? params.search.trim() : "";
  const page = typeof params.page === "string" && params.page ? params.page : "1";
  const cookie = await cookieHeader();
  const [{ session }, data] = await Promise.all([
    getSite(),
    api.admin.projects({ page, perPage: 8, search }, cookie),
  ]);

  const paginationParams: Record<string, string | number> = search ? { search } : {};

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Адмінка</p>
          <h1>Проєкти</h1>
          <p className="page-head__lead">
            Усього {data.meta.total}. Пошук і пагінація працюють на сервері.
          </p>
        </div>
        <div className="page-head__side">
          <a className="button" href="/admin/projects/new">
            <Icon name="plus" /> Новий проєкт
          </a>
        </div>
      </div>

      <div className="toolbar">
        <form className="search" action="/admin/projects" method="get" role="search">
          <label className="visually-hidden" htmlFor="admin-search">
            Пошук проєктів
          </label>
          <span className="search__icon">
            <Icon name="search" />
          </span>
          <input
            id="admin-search"
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Пошук за назвою або описом"
          />
          <button className="button button--small" type="submit">
            Знайти
          </button>
        </form>
        {search ? (
          <a className="text-link text-link--muted" href="/admin/projects">
            Скинути
          </a>
        ) : null}
      </div>

      {data.items.length ? (
        <>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Проєкт</th>
                  <th>Теги</th>
                  <th>Статус</th>
                  <th>Порядок</th>
                  <th>Оновлено</th>
                  <th>
                    <span className="visually-hidden">Дії</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div className="table-project">
                        <span className="table-project__thumb">
                          {project.image ? (
                            <img
                              src={project.image}
                              alt=""
                              width={44}
                              height={44}
                              loading="lazy"
                            />
                          ) : (
                            project.title.slice(0, 1).toUpperCase()
                          )}
                        </span>
                        <span>
                          <a href={`/admin/projects/${project.id}/edit`}>{project.title}</a>
                          <small>/{project.slug}</small>
                        </span>
                      </div>
                    </td>
                    <td>
                      {project.tags.length ? (
                        <>
                          {project.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="mini-tag">
                              {tag}
                            </span>
                          ))}
                          {project.tags.length > 4 ? (
                            <span className="mini-tag">+{project.tags.length - 4}</span>
                          ) : null}
                        </>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      {project.is_active ? (
                        <span className="status status--ok">Активний</span>
                      ) : (
                        <span className="status status--muted">Чернетка</span>
                      )}
                      {project.featured ? (
                        <span className="status status--info">Вибірковий</span>
                      ) : null}
                    </td>
                    <td>{project.sort_order}</td>
                    <td>
                      <time dateTime={project.updated_at}>
                        {formatDateTime(project.updated_at)}
                      </time>
                    </td>
                    <td>
                      <div className="table__actions">
                        <a
                          className="icon-button"
                          href={`/projects/${project.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          title="Переглянути"
                        >
                          <Icon name="external" />
                        </a>
                        <a
                          className="icon-button"
                          href={`/admin/projects/${project.id}/edit`}
                          title="Редагувати"
                        >
                          <Icon name="edit" />
                        </a>
                        <DeleteDialog
                          id={project.id}
                          title={project.title}
                          csrf={session.csrfToken}
                          action={deleteProjectAction.bind(null, project.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={data.meta.page}
            perPage={data.meta.perPage}
            total={data.meta.total}
            totalPages={data.meta.totalPages}
            basePath="/admin/projects"
            params={paginationParams}
          />
        </>
      ) : (
        <EmptyState
          title="Проєктів не знайдено"
          text={
            search ? "Спробуй інший запит." : "Створи перший проєкт, щоб він з'явився на сайті."
          }
        >
          {search ? (
            <a className="button button--ghost" href="/admin/projects">
              Усі проєкти
            </a>
          ) : (
            <a className="button" href="/admin/projects/new">
              Новий проєкт
            </a>
          )}
        </EmptyState>
      )}
    </>
  );
}
