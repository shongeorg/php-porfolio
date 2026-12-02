import type { Metadata } from "next";
import { Icon } from "@portfolio/ui";
import { api } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

const STACK = [
  "TypeScript",
  "Node.js",
  "NestJS",
  "Prisma",
  "SQLite",
  "Next.js",
  "React",
  "HTML",
  "CSS",
  "Git",
  "REST",
  "Accessibility",
];

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getSite();
  return pageMetadata({
    title: "Про мене",
    description: settings.about_text ?? "",
    path: "/about",
  });
}

export default async function AboutPage() {
  const { settings } = await getSite();
  const [stats, health] = await Promise.all([api.stats(), api.health()]);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Про мене</p>
          <h1>{settings.owner_name ?? "Розробник"}</h1>
          <p className="page-head__lead">{settings.owner_role ?? ""}</p>
        </div>
      </div>
      <div className="about-grid">
        <section className="prose">
          <p>{settings.about_text ?? ""}</p>
          <p>
            Цей сайт — навчальний проєкт: API працює на NestJS, запити до SQLite будуються через
            Prisma ORM, вхідні дані перевіряє Zod, а сторінки рендерить Next.js на сервері.
          </p>
          <h2>Стек</h2>
          <ul className="tag-list tag-list--large">
            {STACK.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <aside className="about-aside">
          <section className="panel">
            <h2>Контакти</h2>
            <p>
              <a href={`mailto:${settings.contact_email ?? ""}`}>{settings.contact_email ?? ""}</a>
            </p>
            {settings.github_username ? (
              <p>
                <a
                  href={`https://github.com/${settings.github_username}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="github" /> @{settings.github_username}
                </a>
              </p>
            ) : null}
            <p className="muted">{settings.github_location ?? ""}</p>
          </section>
          <section className="panel">
            <h2>Факти</h2>
            <dl className="meta-list">
              <div>
                <dt>Проєктів у портфоліо</dt>
                <dd>{stats.total}</dd>
              </div>
              <div>
                <dt>Сервер</dt>
                <dd>{health.runtime}</dd>
              </div>
              <div>
                <dt>База</dt>
                <dd>SQLite + Prisma</dd>
              </div>
              <div>
                <dt>Фронтенд</dt>
                <dd>Next.js SSR</dd>
              </div>
            </dl>
          </section>
        </aside>
      </div>
    </>
  );
}
