import { compactNumber, esc, formatDate, queryString, splitTags } from "../helpers";
import type { PageResult, ProjectRow } from "../types";
import type { Theme } from "../theme";

const ICONS: Record<string, string> = {
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 .5A11.5 11.5 0 0 0 .5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2.17c-3.2.7-3.88-1.36-3.88-1.36-.53-1.33-1.29-1.69-1.29-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z"/></svg>',
  arrow:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  external:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3h7v7M21 3l-9 9M19 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5"/></svg>',
  sun:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
  monitor:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  edit:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v5M14 11v5"/></svg>',
  plus:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  logout:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>',
  search:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  star:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="m12 2 3 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.9 21l1.2-6.8-5-4.9 6.9-1Z"/></svg>',
  fork:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a4 4 0 0 0 4 4h4a4 4 0 0 0 4-4V7M12 13v4"/></svg>',
  check:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m4 12 5 5L20 6"/></svg>',
  close:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
};

export function icon(name: keyof typeof ICONS | string): string {
  return ICONS[name] ?? "";
}

export function themeToggle(theme: Theme, nextPath: string, csrf: string): string {
  const order: Theme[] = ["system", "light", "dark"];
  const next = order[(order.indexOf(theme) + 1) % order.length] ?? "system";
  const iconName = theme === "light" ? "sun" : theme === "dark" ? "moon" : "monitor";
  const label = theme === "light" ? "Світла тема" : theme === "dark" ? "Темна тема" : "Системна тема";
  return `<form class="theme-toggle" action="/theme" method="post">
  <input type="hidden" name="_csrf" value="${esc(csrf)}">
  <input type="hidden" name="next" value="${esc(nextPath)}">
  <button type="submit" name="theme" value="${next}" class="icon-button" title="${label}. Перемкнути на ${next}">
    ${icon(iconName)}<span class="visually-hidden">Поточна тема: ${label}. Перемкнути</span>
  </button>
</form>`;
}

export function projectCard(project: ProjectRow): string {
  const tags = splitTags(project.tags);
  const image = project.image
    ? `<img src="${esc(project.image)}" alt="" loading="lazy" width="640" height="360">`
    : `<span class="project-card__initial" aria-hidden="true">${esc(project.title.slice(0, 1).toUpperCase())}</span>`;
  return `<article class="project-card">
  <a class="project-card__media" href="/projects/${esc(project.slug)}" tabindex="-1" aria-hidden="true">
    ${image}
  </a>
  <div class="project-card__body">
    <div class="project-card__meta">
      ${project.featured ? `<span class="badge badge--accent">${icon("star")} Вибірковий</span>` : ""}
      <time datetime="${esc(project.created_at)}">${esc(formatDate(project.created_at))}</time>
    </div>
    <h3 class="project-card__title"><a href="/projects/${esc(project.slug)}">${esc(project.title)}</a></h3>
    <p class="project-card__text">${esc(project.description)}</p>
    ${
      tags.length
        ? `<ul class="tag-list" aria-label="Технології">${tags.map((tag) => `<li>${esc(tag)}</li>`).join("")}</ul>`
        : ""
    }
    <div class="project-card__links">
      <a class="text-link" href="/projects/${esc(project.slug)}">Детальніше ${icon("arrow")}</a>
      ${project.repo_url ? `<a class="text-link text-link--muted" href="${esc(project.repo_url)}" target="_blank" rel="noopener noreferrer">Код ${icon("external")}</a>` : ""}
    </div>
  </div>
</article>`;
}

export function pagination(result: PageResult<unknown>, basePath: string, params: Record<string, string | number> = {}): string {
  if (result.totalPages <= 1) return "";
  const link = (page: number, label: string, extra = ""): string =>
    `<li><a class="pagination__link${extra}" href="${esc(basePath + queryString({ ...params, page }))}"${
      extra.includes("is-current") ? ' aria-current="page"' : ""
    }>${label}</a></li>`;

  const pages = new Set<number>([1, result.totalPages, result.page, result.page - 1, result.page + 1]);
  const sorted = [...pages].filter((page) => page >= 1 && page <= result.totalPages).sort((a, b) => a - b);

  const items: string[] = [];
  items.push(
    result.page > 1
      ? `<li><a class="pagination__link pagination__link--nav" href="${esc(basePath + queryString({ ...params, page: result.page - 1 }))}" rel="prev">← Назад</a></li>`
      : `<li><span class="pagination__link pagination__link--disabled">← Назад</span></li>`,
  );

  let previous = 0;
  for (const page of sorted) {
    if (previous && page - previous > 1) items.push(`<li><span class="pagination__ellipsis">…</span></li>`);
    items.push(link(page, String(page), page === result.page ? " is-current" : ""));
    previous = page;
  }

  items.push(
    result.page < result.totalPages
      ? `<li><a class="pagination__link pagination__link--nav" href="${esc(basePath + queryString({ ...params, page: result.page + 1 }))}" rel="next">Далі →</a></li>`
      : `<li><span class="pagination__link pagination__link--disabled">Далі →</span></li>`,
  );

  return `<nav class="pagination" aria-label="Пагінація">
  <p class="pagination__summary">Сторінка ${result.page} з ${result.totalPages} · усього ${result.total}</p>
  <ul class="pagination__list">${items.join("")}</ul>
</nav>`;
}

export function emptyState(title: string, text: string, action = ""): string {
  return `<div class="empty-state">
  <h2>${esc(title)}</h2>
  <p>${esc(text)}</p>
  ${action}
</div>`;
}

export function statCard(label: string, value: number | string, hint = ""): string {
  const display = typeof value === "number" ? compactNumber(value) : value;
  return `<div class="stat-card">
  <span class="stat-card__label">${esc(label)}</span>
  <strong class="stat-card__value">${esc(display)}</strong>
  ${hint ? `<span class="stat-card__hint">${esc(hint)}</span>` : ""}
</div>`;
}

export function iconButton(href: string, label: string, name: string, modifier = ""): string {
  return `<a class="icon-button${modifier ? ` ${modifier}` : ""}" href="${esc(href)}" title="${esc(label)}" aria-label="${esc(label)}">${icon(name)}</a>`;
}
