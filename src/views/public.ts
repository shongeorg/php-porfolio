import type { BunRequest } from "bun";
import {
  compactNumber,
  esc,
  formatDate,
  formatDateTime,
  queryString,
  safeHref,
  splitTags,
} from "../helpers";
import { settingGet } from "../models/setting";
import { projectStats, projectTags } from "../models/project";
import { repoLanguageStats, topRepos } from "../github";
import type { GithubBundle, PageResult, ProjectRow } from "../types";
import { layout } from "./layout";
import { emptyState, icon, pagination, projectCard } from "./partials";

type PageOptions = {
  req: BunRequest;
  active?: string;
  path?: string;
};

export function homeView(
  options: PageOptions,
  featured: ProjectRow[],
  latest: ProjectRow[],
): string {
  const stats = projectStats();
  const owner = settingGet("owner_name", "Розробник");
  const role = settingGet("owner_role", "Full-stack розробник");
  const github = settingGet("github_username", "");
  const featuredCards = (featured.length ? featured : latest).map(projectCard).join("");
  const body = `<section class="hero">
  <div class="hero__content">
    <p class="eyebrow">Привіт, я ${esc(owner)}</p>
    <h1 class="hero__title">${esc(role)}, який будує <span class="accent">швидкі</span> речі для вебу.</h1>
    <p class="hero__lead">${esc(settingGet("site_tagline", ""))}. ${esc(settingGet("about_text", ""))}</p>
    <div class="hero__actions">
      <a class="button" href="/projects">Дивитися проєкти ${icon("arrow")}</a>
      ${
        github
          ? `<a class="button button--ghost" href="/github">${icon("github")} GitHub</a>`
          : ""
      }
    </div>
    <dl class="hero__stats">
      <div><dt>Проєктів</dt><dd>${stats.total}</dd></div>
      <div><dt>Активних</dt><dd>${stats.active}</dd></div>
      <div><dt>Вибіркових</dt><dd>${stats.featured}</dd></div>
    </dl>
  </div>
  <div class="hero__aside">
    <div class="hero-card">
      <span class="hero-card__label">Зараз</span>
      <p>Пишу на TypeScript, експериментую з Bun і тримаю код простим.</p>
      <ul class="hero-card__list">
        <li>${icon("check")} Bun.serve + власний роутер</li>
        <li>${icon("check")} SQLite без ORM</li>
        <li>${icon("check")} JWT-сесії та CSRF</li>
      </ul>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="featured-title">
  <div class="section__head">
    <div>
      <p class="eyebrow">Портфоліо</p>
      <h2 id="featured-title">Вибрані проєкти</h2>
    </div>
    <a class="text-link" href="/projects">Усі проєкти ${icon("arrow")}</a>
  </div>
  ${
    featuredCards
      ? `<div class="project-grid">${featuredCards}</div>`
      : emptyState("Поки що порожньо", "Додай перший проєкт в адмінці — він з'явиться тут.")
  }
</section>

<section class="section" aria-labelledby="stack-title">
  <div class="section__head">
    <div>
      <p class="eyebrow">Підхід</p>
      <h2 id="stack-title">Що я роблю</h2>
    </div>
  </div>
  <div class="feature-grid">
    <article class="feature">
      <span class="feature__icon">01</span>
      <h3>Серверна частина</h3>
      <p>HTTP-сервіси на Bun, SQLite, власна авторизація та зрозумілі API з пагінацією.</p>
    </article>
    <article class="feature">
      <span class="feature__icon">02</span>
      <h3>Інтерфейси</h3>
      <p>Семантичний HTML, сучасний CSS, адаптивні сітки й доступні компоненти.</p>
    </article>
    <article class="feature">
      <span class="feature__icon">03</span>
      <h3>Інструменти</h3>
      <p>Невеликі утиліти, які прибирають рутину: генератори, дашборди, експортери.</p>
    </article>
  </div>
</section>

<section class="cta">
  <div>
    <p class="eyebrow">Є ідея?</p>
    <h2>Давай зробимо щось корисне.</h2>
    <p>Напиши на <a href="mailto:${esc(settingGet("contact_email", ""))}">${esc(settingGet("contact_email", ""))}</a>.</p>
  </div>
  <a class="button" href="/about">Про мене ${icon("arrow")}</a>
</section>`;
  return layout({ ...options, active: "home", title: settingGet("site_title", "Bun Portfolio"), body });
}

export function projectsView(
  options: PageOptions,
  result: PageResult<ProjectRow>,
  filters: { search?: string; tag?: string },
): string {
  const tags = projectTags();
  const params: Record<string, string | number> = {};
  if (filters.search) params.search = filters.search;
  if (filters.tag) params.tag = filters.tag;
  const tagLinks = tags
    .map(
      (tag) =>
        `<a class="chip${filters.tag === tag ? " chip--active" : ""}" href="/projects${queryString({
          tag,
          search: filters.search,
        })}">${esc(tag)}</a>`,
    )
    .join("");

  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Портфоліо</p>
    <h1>Проєкти</h1>
    <p class="page-head__lead">Усього ${result.total} проєктів. Пошук, фільтри за технологіями та пагінація — усе на сервері.</p>
  </div>
  <div class="page-head__side">
    <a class="button button--ghost" href="/api/projects?page=1&perPage=9">JSON API ${icon("external")}</a>
  </div>
</div>

<div class="toolbar">
  <form class="search" action="/projects" method="get" role="search">
    <label class="visually-hidden" for="project-search">Пошук проєктів</label>
    <span class="search__icon">${icon("search")}</span>
    <input id="project-search" type="search" name="search" value="${esc(filters.search ?? "")}" placeholder="Пошук за назвою або описом">
    ${filters.tag ? `<input type="hidden" name="tag" value="${esc(filters.tag)}">` : ""}
    <button class="button button--small" type="submit">Знайти</button>
  </form>
  ${
    filters.search || filters.tag
      ? `<a class="text-link text-link--muted" href="/projects">Скинути фільтри</a>`
      : ""
  }
</div>

${tags.length ? `<div class="chip-row" aria-label="Фільтр за технологіями">${tagLinks}</div>` : ""}

${
  result.items.length
    ? `<div class="project-grid">${result.items.map(projectCard).join("")}</div>
       ${pagination(result, "/projects", params)}`
    : emptyState(
        "Нічого не знайдено",
        "Спробуй інший запит або скинь фільтри.",
        `<a class="button button--ghost" href="/projects">Усі проєкти</a>`,
      )
}`;
  return layout({
    ...options,
    active: "projects",
    title: "Проєкти",
    description: "Список проєктів із пошуком, фільтрами та пагінацією.",
    body,
  });
}

export function projectDetailView(
  options: PageOptions,
  project: ProjectRow,
  related: ProjectRow[],
): string {
  const tags = splitTags(project.tags);
  const paragraphs = project.description
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean);
  const body = `<article class="project-detail">
  <nav class="breadcrumbs" aria-label="Навігаційний ланцюжок">
    <a href="/">Головна</a><span aria-hidden="true">/</span><a href="/projects">Проєкти</a><span aria-hidden="true">/</span><span aria-current="page">${esc(project.title)}</span>
  </nav>
  <header class="project-detail__head">
    <div>
      <p class="eyebrow">${project.featured ? "Вибірковий проєкт" : "Проєкт"}</p>
      <h1>${esc(project.title)}</h1>
      <p class="project-detail__meta">Оновлено ${esc(formatDate(project.updated_at))}</p>
    </div>
    <div class="project-detail__actions">
      ${project.url ? `<a class="button" href="${esc(safeHref(project.url))}" target="_blank" rel="noopener noreferrer">Демо ${icon("external")}</a>` : ""}
      ${project.repo_url ? `<a class="button button--ghost" href="${esc(safeHref(project.repo_url))}" target="_blank" rel="noopener noreferrer">${icon("github")} Код</a>` : ""}
    </div>
  </header>
  ${
    project.image
      ? `<div class="project-detail__media"><img src="${esc(safeHref(project.image, ""))}" alt="${esc(project.title)}" width="1200" height="675"></div>`
      : ""
  }
  <div class="project-detail__grid">
    <div class="prose">
      ${paragraphs.length ? paragraphs.map((part) => `<p>${esc(part)}</p>`).join("") : "<p>Опис ще не додано.</p>"}
    </div>
    <aside class="project-aside">
      ${
        tags.length
          ? `<div><h2>Технології</h2><ul class="tag-list">${tags.map((tag) => `<li>${esc(tag)}</li>`).join("")}</ul></div>`
          : ""
      }
      <dl class="meta-list">
        <div><dt>Створено</dt><dd>${esc(formatDate(project.created_at))}</dd></div>
        <div><dt>Оновлено</dt><dd>${esc(formatDate(project.updated_at))}</dd></div>
        <div><dt>Статус</dt><dd>${project.is_active ? "Активний" : "Чернетка"}</dd></div>
      </dl>
      <a class="text-link" href="/projects">← Усі проєкти</a>
    </aside>
  </div>
</article>
${
  related.length
    ? `<section class="section" aria-labelledby="related-title">
  <div class="section__head"><div><p class="eyebrow">Далі</p><h2 id="related-title">Схожі проєкти</h2></div></div>
  <div class="project-grid">${related.map(projectCard).join("")}</div>
</section>`
    : ""
}`;
  return layout({
    ...options,
    active: "projects",
    title: project.title,
    description: project.description,
    path: `/projects/${project.slug}`,
    ogType: "article",
    body,
  });
}

export function githubView(options: PageOptions, bundle: GithubBundle | null, page: number, perPage: number): string {
  if (!bundle?.user) {
    const username = settingGet("github_username", "");
    return layout({
      ...options,
      active: "github",
      title: "GitHub",
      description: "Жива панель GitHub з кешуванням відповідей API.",
      body: `<div class="page-head"><div><p class="eyebrow">GitHub</p><h1>Живий GitHub</h1></div></div>
${emptyState(
  "Дані недоступні",
  username
    ? `Не вдалося отримати профіль @${username}. Перевір нік у налаштуваннях або спробуй пізніше.`
    : "Вкажи GitHub-нік у налаштуваннях адмінки.",
  `<a class="button button--ghost" href="/admin/settings">Налаштування</a>`,
)}`,
    });
  }

  const user = bundle.user;
  const totalPages = Math.max(1, Math.ceil(bundle.repos.length / perPage));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * perPage;
  const repos = bundle.repos.slice(start, start + perPage);
  const languages = repoLanguageStats(bundle.repos);
  const maxLanguage = languages[0]?.count ?? 1;
  const top = topRepos(bundle.repos, 3);
  const result: PageResult<ProjectRow> = {
    items: [],
    page: safePage,
    perPage,
    total: bundle.repos.length,
    totalPages,
  };

  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">GitHub</p>
    <h1>Живий GitHub</h1>
    <p class="page-head__lead">Дані з GitHub API, закешовані на годину. Оновлено ${esc(formatDateTime(new Date(bundle.fetchedAt).toISOString()))}${bundle.stale ? " · кеш застарілий" : ""}.</p>
  </div>
  <div class="page-head__side"><a class="button button--ghost" href="https://github.com/${esc(user.login)}" target="_blank" rel="noopener noreferrer">${icon("github")} Профіль</a></div>
</div>

<section class="github-profile">
  <img class="github-profile__avatar" src="${esc(safeHref(user.avatar_url, ""))}" alt="" width="112" height="112" loading="lazy">
  <div class="github-profile__main">
    <h2>${esc(user.name ?? user.login)} <span>@${esc(user.login)}</span></h2>
    <p>${esc(user.bio ?? "Без опису профілю.")}</p>
    <ul class="github-profile__meta">
      ${user.location ? `<li>${esc(user.location)}</li>` : ""}
      ${user.company ? `<li>${esc(user.company)}</li>` : ""}
      ${user.blog ? `<li><a href="${esc(safeHref(user.blog))}" target="_blank" rel="noopener noreferrer">${esc(user.blog)}</a></li>` : ""}
    </ul>
  </div>
  <dl class="github-profile__stats">
    <div><dt>Репозиторії</dt><dd>${compactNumber(user.public_repos)}</dd></div>
    <div><dt>Підписники</dt><dd>${compactNumber(user.followers)}</dd></div>
    <div><dt>Стежить</dt><dd>${compactNumber(user.following)}</dd></div>
  </dl>
</section>

<div class="github-grid">
  <section class="panel" aria-labelledby="repos-title">
    <div class="panel__head"><h2 id="repos-title">Репозиторії</h2><span class="muted">${bundle.repos.length} без форків</span></div>
    ${
      repos.length
        ? `<ul class="repo-list">${repos
            .map(
              (repo) => `<li class="repo">
  <div class="repo__head">
    <a class="repo__name" href="${esc(safeHref(repo.html_url))}" target="_blank" rel="noopener noreferrer">${esc(repo.name)}</a>
    ${repo.language ? `<span class="repo__lang">${esc(repo.language)}</span>` : ""}
  </div>
  <p>${esc(repo.description ?? "Без опису.")}</p>
  <div class="repo__foot">
    <span>${icon("star")} ${compactNumber(repo.stargazers_count)}</span>
    <span>${icon("fork")} ${compactNumber(repo.forks_count)}</span>
    <span>Оновлено ${esc(formatDate(repo.updated_at))}</span>
  </div>
</li>`,
            )
            .join("")}</ul>
        ${pagination(result, "/github", { perPage })}`
        : emptyState("Репозиторіїв немає", "У цього профілю поки що немає публічних репозиторіїв.")
    }
  </section>
  <aside class="github-side">
    <section class="panel">
      <h2>Мови</h2>
      ${
        languages.length
          ? `<ul class="lang-list">${languages
              .map(
                (item) => `<li><span>${esc(item.language)}</span><span class="lang-list__bar"><span style="width:${Math.round((item.count / maxLanguage) * 100)}%"></span></span><strong>${item.count}</strong></li>`,
              )
              .join("")}</ul>`
          : `<p class="muted">Недостатньо даних.</p>`
      }
    </section>
    <section class="panel">
      <h2>Помітні репозиторії</h2>
      ${
        top.length
          ? `<ol class="top-list">${top
              .map(
                (repo) => `<li><a href="${esc(safeHref(repo.html_url))}" target="_blank" rel="noopener noreferrer">${esc(repo.name)}</a><span>${icon("star")} ${compactNumber(repo.stargazers_count)}</span></li>`,
              )
              .join("")}</ol>`
          : `<p class="muted">Немає даних.</p>`
      }
    </section>
    <section class="panel panel--accent">
      <h2>Як це працює</h2>
      <p>Сервер звертається до GitHub API, зберігає відповідь у <code>storage/cache</code> і віддає кеш, якщо API недоступний.</p>
    </section>
  </aside>
</div>`;
  return layout({
    ...options,
    active: "github",
    title: "GitHub",
    description: `Профіль GitHub @${user.login}: репозиторії, мови та статистика.`,
    body,
  });
}

export function aboutView(options: PageOptions): string {
  const github = settingGet("github_username", "");
  const email = settingGet("contact_email", "");
  const stack = ["TypeScript", "Bun", "SQLite", "HTML", "CSS", "Git", "REST", "Accessibility"];
  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Про мене</p>
    <h1>${esc(settingGet("owner_name", "Розробник"))}</h1>
    <p class="page-head__lead">${esc(settingGet("owner_role", ""))}</p>
  </div>
</div>
<div class="about-grid">
  <section class="prose">
    <p>${esc(settingGet("about_text", ""))}</p>
    <p>Цей сайт — навчальний проєкт: він повністю працює на Bun, TypeScript і SQLite. Тут немає фреймворків, ORM та зовнішніх бібліотек — лише стандартні API Bun і власні невеликі модулі.</p>
    <h2>Стек</h2>
    <ul class="tag-list tag-list--large">${stack.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
  </section>
  <aside class="about-aside">
    <section class="panel">
      <h2>Контакти</h2>
      <p><a href="mailto:${esc(email)}">${esc(email)}</a></p>
      ${github ? `<p><a href="https://github.com/${esc(github)}" target="_blank" rel="noopener noreferrer">${icon("github")} @${esc(github)}</a></p>` : ""}
      <p class="muted">${esc(settingGet("github_location", ""))}</p>
    </section>
    <section class="panel">
      <h2>Факти</h2>
      <dl class="meta-list">
        <div><dt>Проєктів у портфоліо</dt><dd>${projectStats().total}</dd></div>
        <div><dt>Сервер</dt><dd>Bun ${Bun.version}</dd></div>
        <div><dt>База</dt><dd>SQLite</dd></div>
      </dl>
    </section>
  </aside>
</div>`;
  return layout({
    ...options,
    active: "about",
    title: "Про мене",
    description: settingGet("about_text", ""),
    body,
  });
}

export function notFoundView(options: PageOptions): string {
  const body = `<section class="not-found">
  <p class="eyebrow">404</p>
  <h1>Сторінку не знайдено</h1>
  <p>Можливо, посилання застаріле або сторінку перейменували.</p>
  <div class="hero__actions">
    <a class="button" href="/">На головну ${icon("arrow")}</a>
    <a class="button button--ghost" href="/projects">Проєкти</a>
  </div>
</section>`;
  return layout({
    ...options,
    title: "404",
    description: "Сторінку не знайдено.",
    body,
    noindex: true,
  });
}


