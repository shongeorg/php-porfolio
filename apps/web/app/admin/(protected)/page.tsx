import type { Metadata } from "next";
import { Icon, StatCard } from "@portfolio/ui";
import { formatDateTime } from "@portfolio/utils";
import { api, cookieHeader } from "@/lib/server-api";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({ title: "Панель", path: "/admin", noindex: true });
}

export default async function AdminDashboardPage() {
  const cookie = await cookieHeader();
  const data = await api.admin.dashboard(cookie);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Адмінка</p>
          <h1>Панель</h1>
          <p className="page-head__lead">
            Короткий огляд портфоліо, останні проєкти та журнал дій.
          </p>
        </div>
        <div className="page-head__side">
          <a className="button" href="/admin/projects/new">
            <Icon name="plus" /> Новий проєкт
          </a>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Усього проєктів" value={data.stats.total} hint="у базі" />
        <StatCard label="Активних" value={data.stats.active} hint="видно на сайті" />
        <StatCard label="Вибіркових" value={data.stats.featured} hint="на головній" />
        <StatCard label="Записів журналу" value={data.stats.activity} hint="історія дій" />
      </div>

      <div className="dashboard-grid">
        <section className="panel" aria-labelledby="latest-title">
          <div className="panel__head">
            <h2 id="latest-title">Останні проєкти</h2>
            <a className="text-link" href="/admin/projects">
              Усі <Icon name="arrow" />
            </a>
          </div>
          {data.latest.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Проєкт</th>
                    <th>Статус</th>
                    <th>Оновлено</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.latest.map((project) => (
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
                        {project.is_active ? (
                          <span className="status status--ok">Активний</span>
                        ) : (
                          <span className="status status--muted">Чернетка</span>
                        )}
                      </td>
                      <td>
                        <time dateTime={project.updated_at}>
                          {formatDateTime(project.updated_at)}
                        </time>
                      </td>
                      <td>
                        <div className="table__actions">
                          <a
                            className="icon-button"
                            href={`/admin/projects/${project.id}/edit`}
                            title="Редагувати"
                          >
                            <Icon name="edit" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">
              Проєктів ще немає. <a href="/admin/projects/new">Створити перший</a>.
            </p>
          )}
        </section>

        <aside className="panel">
          <div className="panel__head">
            <h2>Останні дії</h2>
            <a className="text-link" href="/admin/activity">
              Журнал <Icon name="arrow" />
            </a>
          </div>
          {data.activity.length ? (
            <ol className="timeline">
              {data.activity.map((entry) => (
                <li key={entry.id} className="timeline__item">
                  <span className="timeline__dot" aria-hidden="true" />
                  <div>
                    <strong>{entry.action}</strong>
                    <span className="muted">
                      {entry.actor}
                      {entry.details ? ` · ${entry.details}` : ""}
                    </span>
                    <time dateTime={entry.created_at}>{formatDateTime(entry.created_at)}</time>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">Журнал порожній.</p>
          )}
        </aside>
      </div>
    </>
  );
}
