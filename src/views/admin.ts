import type { BunRequest } from "bun";
import { csrfToken } from "../csrf";
import { esc, formatDate, formatDateTime, safeHref, splitTags } from "../helpers";
import type { ActivityRow, AdminRow, PageResult, ProjectRow } from "../types";
import { layout } from "./layout";
import { emptyState, icon, pagination, statCard } from "./partials";

export type AdminPageOptions = {
  req: BunRequest;
  admin: AdminRow;
  active?: string;
};

export type ProjectFormValues = {
  title: string;
  slug: string;
  description: string;
  url: string;
  repo_url: string;
  image: string;
  tags: string;
  featured: boolean;
  is_active: boolean;
  sort_order: number;
};

export function projectToForm(project: ProjectRow): ProjectFormValues {
  return {
    title: project.title,
    slug: project.slug,
    description: project.description,
    url: project.url,
    repo_url: project.repo_url,
    image: project.image,
    tags: project.tags,
    featured: project.featured === 1,
    is_active: project.is_active === 1,
    sort_order: project.sort_order,
  };
}

function adminPage(
  options: AdminPageOptions,
  title: string,
  body: string,
  description = "",
  status = 200,
): Response {
  return new Response(
    layout({
      req: options.req,
      section: "admin",
      admin: options.admin,
      active: options.active,
      title,
      description,
      body,
      noindex: true,
    }),
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export function loginView(req: BunRequest, error = "", username = ""): Response {
  const body = `<section class="auth">
  <div class="auth__card">
    <p class="eyebrow">Адмінка</p>
    <h1>Вхід</h1>
    <p class="muted">Демо-доступ: <code>admin</code> / <code>admin</code>. Після першого входу зміни пароль у налаштуваннях середовища.</p>
    ${error ? `<div class="flash flash--error" role="alert">${icon("close")}<span>${esc(error)}</span></div>` : ""}
    <form class="form" action="/admin/login" method="post">
      <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
      <input type="hidden" name="next" value="${esc(new URL(req.url).searchParams.get("next") ?? "/admin")}">
      <div class="field">
        <label for="username">Логін</label>
        <input id="username" name="username" value="${esc(username)}" autocomplete="username" required autofocus>
      </div>
      <div class="field">
        <label for="password">Пароль</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
      </div>
      <button class="button button--full" type="submit">Увійти ${icon("arrow")}</button>
    </form>
    <a class="text-link text-link--muted" href="/">← На сайт</a>
  </div>
</section>`;
  return new Response(
    layout({
      req,
      title: "Вхід",
      description: "Вхід до адмінки",
      body,
      noindex: true,
    }),
    { status: error ? 401 : 200, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export function dashboardView(
  options: AdminPageOptions,
  stats: { total: number; active: number; featured: number; activity: number },
  latest: ProjectRow[],
  activity: ActivityRow[],
): Response {
  const projectRows = latest
    .map(
      (project) => `<tr>
  <td data-label="Проєкт"><a href="/admin/projects/${project.id}/edit">${esc(project.title)}</a></td>
  <td data-label="Статус"><span class="status ${project.is_active ? "status--ok" : "status--muted"}">${project.is_active ? "Активний" : "Чернетка"}</span></td>
  <td data-label="Оновлено">${esc(formatDate(project.updated_at))}</td>
</tr>`,
    )
    .join("");

  const activityRows = activity
    .map(
      (item) => `<li class="timeline__item">
  <span class="timeline__dot" aria-hidden="true"></span>
  <div><strong>${esc(item.action)}</strong> <span class="muted">${esc(item.details || item.entity)}</span><time datetime="${esc(item.created_at)}">${esc(formatDateTime(item.created_at))}</time></div>
</li>`,
    )
    .join("");

  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Адмінка</p>
    <h1>Вітаю, ${esc(options.admin.username)}</h1>
    <p class="page-head__lead">Керування проєктами, налаштуваннями та журналом змін.</p>
  </div>
  <div class="page-head__side">
    <a class="button" href="/admin/projects/new">${icon("plus")} Новий проєкт</a>
  </div>
</div>

<div class="stat-grid">
  ${statCard("Усього проєктів", stats.total)}
  ${statCard("Активні", stats.active, "видимі на сайті")}
  ${statCard("Вибіркові", stats.featured, "на головній")}
  ${statCard("Записів у журналі", stats.activity)}
</div>

<div class="dashboard-grid">
  <section class="panel" aria-labelledby="latest-projects">
    <div class="panel__head"><h2 id="latest-projects">Останні проєкти</h2><a class="text-link" href="/admin/projects">Усі ${icon("arrow")}</a></div>
    ${
      latest.length
        ? `<div class="table-wrap"><table class="table"><thead><tr><th>Проєкт</th><th>Статус</th><th>Оновлено</th></tr></thead><tbody>${projectRows}</tbody></table></div>`
        : emptyState("Проєктів немає", "Створи перший проєкт.", `<a class="button button--ghost" href="/admin/projects/new">Створити</a>`)
    }
  </section>
  <section class="panel" aria-labelledby="recent-activity">
    <div class="panel__head"><h2 id="recent-activity">Останні дії</h2><a class="text-link" href="/admin/activity">Журнал ${icon("arrow")}</a></div>
    ${activity.length ? `<ol class="timeline">${activityRows}</ol>` : `<p class="muted">Записів ще немає.</p>`}
  </section>
</div>

<section class="section" aria-labelledby="quick-title">
  <div class="section__head"><div><p class="eyebrow">Швидко</p><h2 id="quick-title">Корисні дії</h2></div></div>
  <div class="quick-grid">
    <a class="quick-card" href="/admin/projects/new"><span class="quick-card__icon">${icon("plus")}</span><strong>Додати проєкт</strong><span>Заповни картку й завантаж зображення.</span></a>
    <a class="quick-card" href="/admin/settings"><span class="quick-card__icon">${icon("edit")}</span><strong>Налаштування сайту</strong><span>Заголовок, опис, GitHub і тема.</span></a>
    <a class="quick-card" href="/" target="_blank" rel="noopener noreferrer"><span class="quick-card__icon">${icon("external")}</span><strong>Відкрити сайт</strong><span>Подивитися, як усе виглядає.</span></a>
  </div>
</section>`;
  return adminPage(options, "Панель", body, "Адміністративна панель");
}

export function projectsAdminView(
  options: AdminPageOptions,
  result: PageResult<ProjectRow>,
  search: string,
): Response {
  const csrf = csrfToken(options.req);
  const rows = result.items
    .map((project) => {
      const tags = splitTags(project.tags).slice(0, 3);
      return `<tr>
  <td data-label="Проєкт">
    <div class="table-project">
      <span class="table-project__thumb">${project.image ? `<img src="${esc(safeHref(project.image, ""))}" alt="" width="48" height="48" loading="lazy">` : esc(project.title.slice(0, 1).toUpperCase())}</span>
      <span><a href="/admin/projects/${project.id}/edit">${esc(project.title)}</a><small>/${esc(project.slug)}</small></span>
    </div>
  </td>
  <td data-label="Статус"><span class="status ${project.is_active ? "status--ok" : "status--muted"}">${project.is_active ? "Активний" : "Чернетка"}</span>${project.featured ? `<span class="badge badge--accent">${icon("star")}</span>` : ""}</td>
  <td data-label="Теги">${tags.length ? tags.map((tag) => `<span class="mini-tag">${esc(tag)}</span>`).join("") : `<span class="muted">—</span>`}</td>
  <td data-label="Оновлено">${esc(formatDate(project.updated_at))}</td>
  <td data-label="Дії" class="table__actions">
    <a class="icon-button" href="/admin/projects/${project.id}/edit" title="Редагувати" aria-label="Редагувати ${esc(project.title)}">${icon("edit")}</a>
    <button class="icon-button icon-button--danger" type="button" command="show-modal" commandfor="delete-${project.id}" title="Видалити" aria-label="Видалити ${esc(project.title)}">${icon("trash")}</button>
  </td>
</tr>`;
    })
    .join("");

  const dialogs = result.items
    .map(
      (project) => `<dialog id="delete-${project.id}" class="dialog" aria-labelledby="delete-title-${project.id}">
  <h2 id="delete-title-${project.id}">Видалити «${esc(project.title)}»?</h2>
  <p>Проєкт зникне з сайту разом із завантаженим зображенням. Дію не можна скасувати.</p>
  <div class="dialog__actions">
    <form method="dialog"><button class="button button--ghost" type="submit">Скасувати</button></form>
    <form action="/admin/projects/${project.id}/delete" method="post">
      <input type="hidden" name="_csrf" value="${esc(csrf)}">
      <button class="button button--danger" type="submit">${icon("trash")} Видалити</button>
    </form>
  </div>
</dialog>`,
    )
    .join("");

  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Контент</p>
    <h1>Проєкти</h1>
    <p class="page-head__lead">${result.total} записів. Пошук і пагінація працюють на сервері.</p>
  </div>
  <div class="page-head__side"><a class="button" href="/admin/projects/new">${icon("plus")} Новий проєкт</a></div>
</div>
<div class="toolbar">
  <form class="search" action="/admin/projects" method="get" role="search">
    <label class="visually-hidden" for="admin-search">Пошук проєктів</label>
    <span class="search__icon">${icon("search")}</span>
    <input id="admin-search" type="search" name="search" value="${esc(search)}" placeholder="Назва, опис або тег">
    <button class="button button--small" type="submit">Знайти</button>
  </form>
  ${search ? `<a class="text-link text-link--muted" href="/admin/projects">Скинути</a>` : ""}
</div>
${
  result.items.length
    ? `<div class="table-wrap"><table class="table"><thead><tr><th>Проєкт</th><th>Статус</th><th>Теги</th><th>Оновлено</th><th><span class="visually-hidden">Дії</span></th></tr></thead><tbody>${rows}</tbody></table></div>
       ${pagination(result, "/admin/projects", search ? { search } : {})}`
    : emptyState("Проєктів не знайдено", "Додай новий проєкт або зміни пошуковий запит.", `<a class="button button--ghost" href="/admin/projects/new">Створити</a>`)
}
${dialogs}`;
  return adminPage(options, "Проєкти", body, "Керування проєктами");
}

export function projectFormView(
  options: AdminPageOptions,
  values: ProjectFormValues,
  errors: string[] = [],
  editing: ProjectRow | null = null,
): Response {
  const isEdit = editing !== null;
  const action = isEdit ? `/admin/projects/${editing.id}/edit` : "/admin/projects/new";
  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">${isEdit ? "Редагування" : "Створення"}</p>
    <h1>${isEdit ? esc(editing.title) : "Новий проєкт"}</h1>
    <p class="page-head__lead">Поля з <span class="required">*</span> обов'язкові. Зображення до 5 МБ.</p>
  </div>
  <div class="page-head__side"><a class="button button--ghost" href="/admin/projects">← До списку</a></div>
</div>
${
  errors.length
    ? `<div class="flash flash--error" role="alert">${icon("close")}<div><strong>Перевір форму:</strong><ul>${errors.map((error) => `<li>${esc(error)}</li>`).join("")}</ul></div></div>`
    : ""
}
<form class="form form--wide" action="${action}" method="post" enctype="multipart/form-data">
  <input type="hidden" name="_csrf" value="${esc(csrfToken(options.req))}">
  <div class="form-grid">
    <div class="field field--span">
      <label for="title">Назва <span class="required">*</span></label>
      <input id="title" name="title" value="${esc(values.title)}" required maxlength="120">
    </div>
    <div class="field">
      <label for="slug">Slug</label>
      <input id="slug" name="slug" value="${esc(values.slug)}" maxlength="120" placeholder="авто з назви">
      <span class="field__hint">Латиницею, через дефіс. Порожнє — згенерується автоматично.</span>
    </div>
    <div class="field">
      <label for="sort_order">Порядок</label>
      <input id="sort_order" name="sort_order" type="number" step="1" value="${values.sort_order}">
      <span class="field__hint">Менше число — вище у списку.</span>
    </div>
    <div class="field field--span">
      <label for="description">Опис <span class="required">*</span></label>
      <textarea id="description" name="description" rows="7" required maxlength="4000">${esc(values.description)}</textarea>
      <span class="field__hint">Порожній рядок між абзацами створить новий параграф.</span>
    </div>
    <div class="field">
      <label for="url">Демо-URL</label>
      <input id="url" name="url" type="url" value="${esc(values.url)}" placeholder="https://">
    </div>
    <div class="field">
      <label for="repo_url">Репозиторій</label>
      <input id="repo_url" name="repo_url" type="url" value="${esc(values.repo_url)}" placeholder="https://github.com/...">
    </div>
    <div class="field field--span">
      <label for="tags">Теги</label>
      <input id="tags" name="tags" value="${esc(values.tags)}" placeholder="TypeScript, Bun, SQLite" maxlength="300">
      <span class="field__hint">Через кому, до 12 тегів.</span>
    </div>
    <div class="field field--span">
      <label for="image">Зображення</label>
      <input id="image" name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif">
      ${
        values.image
          ? `<div class="image-preview"><img src="${esc(safeHref(values.image, ""))}" alt="Поточне зображення" width="320" height="180"><label class="checkbox"><input type="checkbox" name="remove_image" value="1"> Прибрати зображення</label></div>`
          : ""
      }
    </div>
  </div>
  <div class="check-row">
    <label class="checkbox"><input type="checkbox" name="featured" value="1"${values.featured ? " checked" : ""}> Вибірковий проєкт</label>
    <label class="checkbox"><input type="checkbox" name="is_active" value="1"${values.is_active ? " checked" : ""}> Показувати на сайті</label>
  </div>
  <div class="form__actions">
    <button class="button" type="submit">${isEdit ? "Зберегти зміни" : "Створити проєкт"} ${icon("check")}</button>
    <a class="button button--ghost" href="/admin/projects">Скасувати</a>
    ${isEdit ? `<a class="text-link" href="/projects/${esc(editing.slug)}" target="_blank" rel="noopener noreferrer">Переглянути ${icon("external")}</a>` : ""}
  </div>
</form>`;
  return adminPage(options, isEdit ? `Редагування: ${editing.title}` : "Новий проєкт", body, "Форма проєкту", errors.length ? 422 : 200);
}

export function settingsView(
  options: AdminPageOptions,
  values: Record<string, string>,
  errors: string[] = [],
): Response {
  const theme = values.theme ?? "system";
  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Конфігурація</p>
    <h1>Налаштування</h1>
    <p class="page-head__lead">Тексти, контакти, GitHub-профіль і тема за замовчуванням.</p>
  </div>
</div>
${
  errors.length
    ? `<div class="flash flash--error" role="alert">${icon("close")}<div><strong>Перевір форму:</strong><ul>${errors.map((error) => `<li>${esc(error)}</li>`).join("")}</ul></div></div>`
    : ""
}
<form class="form form--wide" action="/admin/settings" method="post">
  <input type="hidden" name="_csrf" value="${esc(csrfToken(options.req))}">
  <fieldset class="fieldset">
    <legend>Основне</legend>
    <div class="form-grid">
      <div class="field">
        <label for="site_title">Назва сайту</label>
        <input id="site_title" name="site_title" value="${esc(values.site_title ?? "")}" required maxlength="80">
      </div>
      <div class="field">
        <label for="owner_name">Ім'я власника</label>
        <input id="owner_name" name="owner_name" value="${esc(values.owner_name ?? "")}" maxlength="80">
      </div>
      <div class="field">
        <label for="owner_role">Роль</label>
        <input id="owner_role" name="owner_role" value="${esc(values.owner_role ?? "")}" maxlength="120">
      </div>
      <div class="field">
        <label for="contact_email">Email</label>
        <input id="contact_email" name="contact_email" type="email" value="${esc(values.contact_email ?? "")}">
      </div>
      <div class="field field--span">
        <label for="site_tagline">Слоган</label>
        <input id="site_tagline" name="site_tagline" value="${esc(values.site_tagline ?? "")}" maxlength="160">
      </div>
      <div class="field field--span">
        <label for="site_description">SEO-опис</label>
        <textarea id="site_description" name="site_description" rows="3" maxlength="300">${esc(values.site_description ?? "")}</textarea>
      </div>
      <div class="field field--span">
        <label for="about_text">Про мене</label>
        <textarea id="about_text" name="about_text" rows="5" maxlength="2000">${esc(values.about_text ?? "")}</textarea>
      </div>
    </div>
  </fieldset>

  <fieldset class="fieldset">
    <legend>GitHub</legend>
    <div class="form-grid">
      <div class="field">
        <label for="github_username">Нікнейм</label>
        <input id="github_username" name="github_username" value="${esc(values.github_username ?? "")}" maxlength="60">
        <span class="field__hint">Використовується для панелі GitHub і кешу.</span>
      </div>
      <div class="field">
        <label for="github_location">Локація</label>
        <input id="github_location" name="github_location" value="${esc(values.github_location ?? "")}" maxlength="80">
      </div>
    </div>
  </fieldset>

  <fieldset class="fieldset">
    <legend>Вигляд</legend>
    <div class="form-grid">
      <div class="field">
        <label for="theme">Тема за замовчуванням</label>
        <select id="theme" name="theme">
          <option value="system"${theme === "system" ? " selected" : ""}>Системна</option>
          <option value="light"${theme === "light" ? " selected" : ""}>Світла</option>
          <option value="dark"${theme === "dark" ? " selected" : ""}>Темна</option>
        </select>
      </div>
      <div class="field">
        <label for="accent">Акцентний колір</label>
        <div class="color-field">
          <input id="accent" name="accent" type="color" value="${esc(values.accent ?? "#e8572a")}">
          <input name="accent_text" value="${esc(values.accent ?? "#e8572a")}" pattern="^#[0-9a-fA-F]{6}$" maxlength="7" aria-label="Акцентний колір у HEX">
        </div>
        <span class="field__hint">HEX-формат, наприклад #e8572a.</span>
      </div>
    </div>
  </fieldset>

  <div class="form__actions">
    <button class="button" type="submit">Зберегти налаштування ${icon("check")}</button>
    <a class="button button--ghost" href="/admin">Скасувати</a>
  </div>
</form>`;
  return adminPage(options, "Налаштування", body, "Налаштування сайту", errors.length ? 422 : 200);
}

export function activityView(options: AdminPageOptions, result: PageResult<ActivityRow>): Response {
  const rows = result.items
    .map(
      (item) => `<tr>
  <td data-label="Час"><time datetime="${esc(item.created_at)}">${esc(formatDateTime(item.created_at))}</time></td>
  <td data-label="Хто">${esc(item.actor || "система")}</td>
  <td data-label="Дія"><span class="status status--info">${esc(item.action)}</span></td>
  <td data-label="Об'єкт">${esc(item.entity)}${item.entity_id !== null ? ` #${item.entity_id}` : ""}</td>
  <td data-label="Деталі">${esc(item.details || "—")}</td>
</tr>`,
    )
    .join("");

  const body = `<div class="page-head">
  <div>
    <p class="eyebrow">Аудит</p>
    <h1>Журнал дій</h1>
    <p class="page-head__lead">${result.total} записів. Останні зміни в адмінці.</p>
  </div>
</div>
${
  result.items.length
    ? `<div class="table-wrap"><table class="table"><thead><tr><th>Час</th><th>Хто</th><th>Дія</th><th>Об'єкт</th><th>Деталі</th></tr></thead><tbody>${rows}</tbody></table></div>
       ${pagination(result, "/admin/activity")}`
    : emptyState("Журнал порожній", "Тут з'являться входи, створення, редагування та видалення.")
}`;
  return adminPage(options, "Журнал", body, "Журнал дій адміністратора");
}

export function adminNotFound(options: AdminPageOptions, message = "Запис не знайдено."): Response {
  const body = emptyState("404", message, `<a class="button button--ghost" href="/admin">До панелі</a>`);
  return adminPage(options, "Не знайдено", body, message, 404);
}
