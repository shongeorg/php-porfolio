import type { BunRequest } from "bun";
import { csrfToken } from "../csrf";
import { esc, stripTags } from "../helpers";
import { settingGet } from "../models/setting";
import { PUBLIC_URL } from "../config";
import { resolveTheme, themeAttribute, type Theme } from "../theme";
import type { AdminRow } from "../types";
import { icon, themeToggle } from "./partials";

export type LayoutOptions = {
  req: BunRequest;
  title: string;
  description?: string;
  body: string;
  section?: "public" | "admin";
  active?: string;
  admin?: AdminRow | null;
  theme?: Theme;
  path?: string;
  ogType?: string;
  noindex?: boolean;
};

const PUBLIC_NAV = [
  { key: "home", href: "/", label: "Головна" },
  { key: "projects", href: "/projects", label: "Проєкти" },
  { key: "github", href: "/github", label: "GitHub" },
  { key: "about", href: "/about", label: "Про мене" },
];

const ADMIN_NAV = [
  { key: "dashboard", href: "/admin", label: "Панель" },
  { key: "projects", href: "/admin/projects", label: "Проєкти" },
  { key: "settings", href: "/admin/settings", label: "Налаштування" },
  { key: "activity", href: "/admin/activity", label: "Журнал" },
];

function flash(req: BunRequest): string {
  const url = new URL(req.url);
  const notice = url.searchParams.get("notice");
  const error = url.searchParams.get("error");
  const parts: string[] = [];
  if (notice) {
    parts.push(`<div class="flash flash--success" role="status">${icon("check")}<span>${esc(notice)}</span></div>`);
  }
  if (error) {
    parts.push(`<div class="flash flash--error" role="alert">${icon("close")}<span>${esc(error)}</span></div>`);
  }
  return parts.join("");
}

function publicHeader(active: string | undefined, theme: Theme, req: BunRequest, admin: AdminRow | null): string {
  const currentPath = new URL(req.url).pathname + new URL(req.url).search;
  const nav = PUBLIC_NAV.map(
    (item) =>
      `<li><a href="${item.href}"${active === item.key ? ' aria-current="page"' : ""}>${esc(item.label)}</a></li>`,
  ).join("");
  return `<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="/">
      <span class="brand__mark" aria-hidden="true">B</span>
      <span class="brand__text"><strong>${esc(settingGet("site_title", "Bun Portfolio"))}</strong><small>${esc(settingGet("owner_role", "Розробник"))}</small></span>
    </a>
    <nav class="site-nav" aria-label="Головна навігація">
      <ul>${nav}</ul>
    </nav>
    <div class="site-header__actions">
      ${themeToggle(theme, currentPath, csrfToken(req))}
      ${
        admin
          ? `<a class="button button--ghost button--small" href="/admin">Панель</a>`
          : `<a class="button button--ghost button--small" href="/admin/login">Вхід</a>`
      }
    </div>
  </div>
</header>`;
}

function adminBar(active: string | undefined, req: BunRequest): string {
  const nav = ADMIN_NAV.map(
    (item) =>
      `<li><a href="${item.href}"${active === item.key ? ' aria-current="page"' : ""}>${esc(item.label)}</a></li>`,
  ).join("");
  return `<div class="admin-bar">
  <div class="wrap admin-bar__inner">
    <nav aria-label="Адміністрування"><ul class="admin-nav">${nav}</ul></nav>
    <div class="admin-bar__actions">
      <a class="text-link text-link--muted" href="/">На сайт ${icon("external")}</a>
      <form action="/admin/logout" method="post">
        <input type="hidden" name="_csrf" value="${esc(csrfToken(req))}">
        <button class="button button--ghost button--small" type="submit">${icon("logout")} Вийти</button>
      </form>
    </div>
  </div>
</div>`;
}

function footer(): string {
  const year = new Date().getFullYear();
  const github = settingGet("github_username", "");
  return `<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <div class="site-footer__brand">
      <strong>${esc(settingGet("site_title", "Bun Portfolio"))}</strong>
      <p>${esc(settingGet("site_tagline", ""))}</p>
    </div>
    <div class="site-footer__links">
      <a href="/projects">Проєкти</a>
      <a href="/github">GitHub</a>
      <a href="/about">Про мене</a>
      <a href="/sitemap.xml">Карта сайту</a>
      ${github ? `<a href="https://github.com/${esc(github)}" target="_blank" rel="noopener noreferrer">@${esc(github)}</a>` : ""}
    </div>
    <p class="site-footer__note">© ${year} · Bun + TypeScript + SQLite</p>
  </div>
</footer>`;
}

export function layout(options: LayoutOptions): string {
  const { req } = options;
  const url = new URL(req.url);
  const section = options.section ?? "public";
  const theme = options.theme ?? resolveTheme(req);
  const admin = options.admin ?? null;
  const siteTitle = settingGet("site_title", "Bun Portfolio");
  const defaultDescription = settingGet("site_description", "");
  const description = stripTags(options.description ?? defaultDescription, 200);
  const title = options.title === siteTitle ? siteTitle : `${options.title} — ${siteTitle}`;
  const path = options.path ?? url.pathname;
  const canonical = new URL(path, PUBLIC_URL).toString();
  const noindex = options.noindex ? '<meta name="robots" content="noindex, nofollow">' : "";
  const accentValue = settingGet("accent", "#e8572a");
  const accent = /^#[0-9a-fA-F]{6}$/.test(accentValue) ? accentValue : "#e8572a";
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteTitle,
        url: PUBLIC_URL,
        description: defaultDescription,
      },
      {
        "@type": "Person",
        name: settingGet("owner_name", ""),
        jobTitle: settingGet("owner_role", ""),
        url: PUBLIC_URL,
        sameAs: settingGet("github_username", "")
          ? [`https://github.com/${settingGet("github_username", "")}`]
          : [],
      },
    ],
  });

  return `<!doctype html>
<html lang="uk"${themeAttribute(theme)} style="--accent: ${accent}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
  ${noindex}
  <meta property="og:type" content="${esc(options.ogType ?? "website")}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:site_name" content="${esc(siteTitle)}">
  <meta property="og:locale" content="uk_UA">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/style.css">
  <script type="application/ld+json">${jsonLd.replace(/</g, "\\u003c")}</script>
</head>
<body data-section="${section}">
  <a class="skip-link" href="#main">Перейти до вмісту</a>
  ${publicHeader(options.active, theme, req, admin)}
  ${section === "admin" ? adminBar(options.active, req) : ""}
  <main id="main" class="main${section === "admin" ? " main--admin" : ""}">
    <div class="${section === "admin" ? "wrap admin-wrap" : "wrap"}">
      ${flash(req)}
      ${options.body}
    </div>
  </main>
  ${footer()}
</body>
</html>`;
}
