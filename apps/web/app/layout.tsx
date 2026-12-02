import type { Metadata, Viewport } from "next";
import type { CSSProperties, ReactNode } from "react";
import { cookies, headers } from "next/headers";
import { Flash, Icon, ThemeToggle } from "@portfolio/ui";
import { getSite } from "@/lib/site";
import { pageMetadata, siteJsonLd } from "@/lib/seo";
import { logoutAction, themeAction } from "./actions";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata();
}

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

const THEMES = new Set(["system", "light", "dark"]);

function activePublic(pathname: string): string {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/projects")) return "projects";
  if (pathname.startsWith("/github")) return "github";
  if (pathname.startsWith("/about")) return "about";
  return "";
}

function activeAdmin(pathname: string): string {
  if (pathname === "/admin") return "dashboard";
  if (pathname.startsWith("/admin/projects")) return "projects";
  if (pathname.startsWith("/admin/settings")) return "settings";
  if (pathname.startsWith("/admin/activity")) return "activity";
  return "";
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { settings, session } = await getSite();
  const store = await cookies();
  const themeCookie = store.get("theme")?.value ?? "";
  const saved = settings.theme ?? "system";
  const theme = THEMES.has(themeCookie) ? themeCookie : THEMES.has(saved) ? saved : "system";
  const accent = /^#[0-9a-fA-F]{6}$/.test(settings.accent ?? "") ? settings.accent : "#e8572a";

  const fullPath = (await headers()).get("x-pathname") ?? "/";
  const [pathname, query = ""] = fullPath.split("?");
  const params = new URLSearchParams(query);
  const notice = params.get("notice") ?? "";
  const error = params.get("error") ?? "";

  const isAdminSection = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const currentPublic = activePublic(pathname);
  const currentAdmin = activeAdmin(pathname);
  const year = new Date().getFullYear();

  return (
    <html
      lang="uk"
      data-theme={theme === "system" ? undefined : theme}
      style={{ "--accent": accent } as CSSProperties}
    >
      <body>
        <a className="skip-link" href="#main">
          Перейти до вмісту
        </a>

        <header className="site-header">
          <div className="wrap site-header__inner">
            <a className="brand" href="/">
              <span className="brand__mark" aria-hidden="true">
                B
              </span>
              <span className="brand__text">
                <strong>{settings.site_title ?? "Bun Portfolio"}</strong>
                <small>{settings.owner_role ?? "Розробник"}</small>
              </span>
            </a>
            <nav className="site-nav" aria-label="Головна навігація">
              <ul>
                {PUBLIC_NAV.map((item) => (
                  <li key={item.key}>
                    <a href={item.href} aria-current={currentPublic === item.key ? "page" : undefined}>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="site-header__actions">
              <ThemeToggle
                theme={session.theme}
                next={fullPath}
                csrf={session.csrfToken}
                action={themeAction}
              />
              {session.admin ? (
                <a className="button button--ghost button--small" href="/admin">
                  Панель
                </a>
              ) : (
                <a className="button button--ghost button--small" href="/admin/login">
                  Вхід
                </a>
              )}
            </div>
          </div>
        </header>

        {isAdminSection ? (
          <div className="admin-bar">
            <div className="wrap admin-bar__inner">
              <nav aria-label="Адміністрування">
                <ul className="admin-nav">
                  {ADMIN_NAV.map((item) => (
                    <li key={item.key}>
                      <a href={item.href} aria-current={currentAdmin === item.key ? "page" : undefined}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="admin-bar__actions">
                <a className="text-link text-link--muted" href="/">
                  На сайт <Icon name="external" />
                </a>
                <form action={logoutAction}>
                  <input type="hidden" name="_csrf" value={session.csrfToken} />
                  <button className="button button--ghost button--small" type="submit">
                    <Icon name="logout" /> Вийти
                  </button>
                </form>
              </div>
            </div>
          </div>
        ) : null}

        <main id="main" className={isAdminSection ? "main main--admin" : "main"}>
          <div className={isAdminSection ? "wrap admin-wrap" : "wrap"}>
            <Flash notice={notice} error={error} />
            {children}
          </div>
        </main>

        <footer className="site-footer">
          <div className="wrap site-footer__inner">
            <div className="site-footer__brand">
              <strong>{settings.site_title ?? "Bun Portfolio"}</strong>
              <p>{settings.site_tagline ?? ""}</p>
            </div>
            <div className="site-footer__links">
              <a href="/projects">Проєкти</a>
              <a href="/github">GitHub</a>
              <a href="/about">Про мене</a>
              <a href="/sitemap.xml">Карта сайту</a>
              {settings.github_username ? (
                <a
                  href={`https://github.com/${settings.github_username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  @{settings.github_username}
                </a>
              ) : null}
            </div>
            <p className="site-footer__note">© {year} · NestJS + Prisma + Next.js</p>
          </div>
        </footer>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: siteJsonLd(settings) }}
        />
      </body>
    </html>
  );
}
