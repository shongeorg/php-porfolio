import type { Metadata } from "next";
import type { GithubResponse } from "@portfolio/contracts";
import { EmptyState, Icon, Pagination } from "@portfolio/ui";
import { compactNumber, formatDate, formatDateTime, safeHref } from "@portfolio/utils";
import { api } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata({
    title: "GitHub",
    description: "Жива панель GitHub з кешуванням відповідей API.",
    path: "/github",
  });
}

export default async function GithubPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const page = typeof params.page === "string" && params.page ? params.page : "1";
  const { settings } = await getSite();

  let payload: GithubResponse | null = null;
  try {
    payload = await api.github({ page, perPage: 6 });
  } catch {
    payload = null;
  }

  if (!payload) {
    return (
      <>
        <div className="page-head">
          <div>
            <p className="eyebrow">GitHub</p>
            <h1>Живий GitHub</h1>
          </div>
        </div>
        <EmptyState
          title="Дані недоступні"
          text={
            settings.github_username
              ? `Не вдалося отримати профіль @${settings.github_username}. Перевір нік у налаштуваннях або спробуй пізніше.`
              : "Вкажи GitHub-нік у налаштуваннях адмінки."
          }
        >
          <a className="button button--ghost" href="/admin/settings">
            Налаштування
          </a>
        </EmptyState>
      </>
    );
  }

  const data = payload.data;
  const meta = payload.meta;
  const languages = data.languages;
  const maxLanguage = languages[0]?.count ?? 1;

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">GitHub</p>
          <h1>Живий GitHub</h1>
          <p className="page-head__lead">
            Дані з GitHub API, закешовані на годину. Оновлено {formatDateTime(meta.fetchedAt)}
            {meta.stale ? " · кеш застарілий" : ""}.
          </p>
        </div>
        <div className="page-head__side">
          <a
            className="button button--ghost"
            href={`https://github.com/${data.user.login}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="github" /> Профіль
          </a>
        </div>
      </div>

      <section className="github-profile">
        <img
          className="github-profile__avatar"
          src={safeHref(data.user.avatar_url, "")}
          alt=""
          width={112}
          height={112}
          loading="lazy"
        />
        <div className="github-profile__main">
          <h2>
            {data.user.name ?? data.user.login} <span>@{data.user.login}</span>
          </h2>
          <p>{data.user.bio ?? "Без опису профілю."}</p>
          <ul className="github-profile__meta">
            {data.user.location ? <li>{data.user.location}</li> : null}
            {data.user.company ? <li>{data.user.company}</li> : null}
            {data.user.blog ? (
              <li>
                <a href={safeHref(data.user.blog)} target="_blank" rel="noopener noreferrer">
                  {data.user.blog}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
        <dl className="github-profile__stats">
          <div>
            <dt>Репозиторії</dt>
            <dd>{compactNumber(data.user.public_repos)}</dd>
          </div>
          <div>
            <dt>Підписники</dt>
            <dd>{compactNumber(data.user.followers)}</dd>
          </div>
          <div>
            <dt>Стежить</dt>
            <dd>{compactNumber(data.user.following)}</dd>
          </div>
        </dl>
      </section>

      <div className="github-grid">
        <section className="panel" aria-labelledby="repos-title">
          <div className="panel__head">
            <h2 id="repos-title">Репозиторії</h2>
            <span className="muted">{meta.total} без форків</span>
          </div>
          {data.repos.length ? (
            <>
              <ul className="repo-list">
                {data.repos.map((repo) => (
                  <li key={repo.id} className="repo">
                    <div className="repo__head">
                      <a
                        className="repo__name"
                        href={safeHref(repo.html_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {repo.name}
                      </a>
                      {repo.language ? <span className="repo__lang">{repo.language}</span> : null}
                    </div>
                    <p>{repo.description ?? "Без опису."}</p>
                    <div className="repo__foot">
                      <span>
                        <Icon name="star" /> {compactNumber(repo.stars)}
                      </span>
                      <span>
                        <Icon name="fork" /> {compactNumber(repo.forks)}
                      </span>
                      <span>Оновлено {formatDate(repo.updated_at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
              <Pagination
                page={meta.page}
                perPage={meta.perPage}
                total={meta.total}
                totalPages={meta.totalPages}
                basePath="/github"
              />
            </>
          ) : (
            <EmptyState
              title="Репозиторіїв немає"
              text="У цього профілю поки що немає публічних репозиторіїв."
            />
          )}
        </section>
        <aside className="github-side">
          <section className="panel">
            <h2>Мови</h2>
            {languages.length ? (
              <ul className="lang-list">
                {languages.map((item) => (
                  <li key={item.language}>
                    <span>{item.language}</span>
                    <span className="lang-list__bar">
                      <span style={{ width: `${Math.round((item.count / maxLanguage) * 100)}%` }} />
                    </span>
                    <strong>{item.count}</strong>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Недостатньо даних.</p>
            )}
          </section>
          <section className="panel">
            <h2>Помітні репозиторії</h2>
            {data.top.length ? (
              <ol className="top-list">
                {data.top.map((repo) => (
                  <li key={repo.name}>
                    <a
                      href={safeHref(repo.html_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {repo.name}
                    </a>
                    <span>
                      <Icon name="star" /> {compactNumber(repo.stars)}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">Немає даних.</p>
            )}
          </section>
          <section className="panel panel--accent">
            <h2>Як це працює</h2>
            <p>
              Сервер звертається до GitHub API, зберігає відповідь у <code>storage/cache</code> і
              віддає кеш, якщо API недоступний.
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
