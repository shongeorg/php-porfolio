import type { Metadata } from "next";
import type { Stats } from "@portfolio/contracts";
import { EmptyState, Icon, ProjectCard } from "@portfolio/ui";
import { api, cookieHeader } from "@/lib/server-api";
import { getSite } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  return pageMetadata();
}

export default async function HomePage() {
  const { settings } = await getSite();
  const cookie = await cookieHeader();

  const [featured, latest, stats] = await Promise.all([
    api.projects({ featured: "1", page: 1, perPage: 3 }, cookie),
    api.projects({ page: 1, perPage: 3, order: "newest" }, cookie),
    api.stats(),
  ]);

  const cards = featured.data.length ? featured.data : latest.data;
  const counters = stats satisfies Stats;

  return (
    <>
      <section className="hero">
        <div className="hero__content">
          <p className="eyebrow">Привіт, я {settings.owner_name ?? "Розробник"}</p>
          <h1 className="hero__title">
            {settings.owner_role ?? "Full-stack розробник"}, який будує{" "}
            <span className="accent">швидкі</span> речі для вебу.
          </h1>
          <p className="hero__lead">
            {settings.site_tagline ?? ""}. {settings.about_text ?? ""}
          </p>
          <div className="hero__actions">
            <a className="button" href="/projects">
              Дивитися проєкти <Icon name="arrow" />
            </a>
            {settings.github_username ? (
              <a className="button button--ghost" href="/github">
                <Icon name="github" /> GitHub
              </a>
            ) : null}
          </div>
          <dl className="hero__stats">
            <div>
              <dt>Проєктів</dt>
              <dd>{counters.total}</dd>
            </div>
            <div>
              <dt>Активних</dt>
              <dd>{counters.active}</dd>
            </div>
            <div>
              <dt>Вибіркових</dt>
              <dd>{counters.featured}</dd>
            </div>
          </dl>
        </div>
        <div className="hero__aside">
          <div className="hero-card">
            <span className="hero-card__label">Зараз</span>
            <p>Пишу на TypeScript, будую API на NestJS та рендерю інтерфейси через Next.js.</p>
            <ul className="hero-card__list">
              <li>
                <Icon name="check" /> NestJS + Zod + OpenAPI
              </li>
              <li>
                <Icon name="check" /> Prisma ORM і SQLite
              </li>
              <li>
                <Icon name="check" /> Next.js SSR і JWT-сесії
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="featured-title">
        <div className="section__head">
          <div>
            <p className="eyebrow">Портфоліо</p>
            <h2 id="featured-title">Вибрані проєкти</h2>
          </div>
          <a className="text-link" href="/projects">
            Усі проєкти <Icon name="arrow" />
          </a>
        </div>
        {cards.length ? (
          <div className="project-grid">
            {cards.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Поки що порожньо"
            text="Додай перший проєкт в адмінці — він з'явиться тут."
          />
        )}
      </section>

      <section className="section" aria-labelledby="stack-title">
        <div className="section__head">
          <div>
            <p className="eyebrow">Підхід</p>
            <h2 id="stack-title">Що я роблю</h2>
          </div>
        </div>
        <div className="feature-grid">
          <article className="feature">
            <span className="feature__icon">01</span>
            <h3>Серверна частина</h3>
            <p>API на NestJS, типізовані запити через Prisma ORM, SQLite та валідація Zod.</p>
          </article>
          <article className="feature">
            <span className="feature__icon">02</span>
            <h3>Інтерфейси</h3>
            <p>Next.js із серверним рендерингом, семантичний HTML і адаптивні компоненти.</p>
          </article>
          <article className="feature">
            <span className="feature__icon">03</span>
            <h3>Інструменти</h3>
            <p>Невеликі утиліти, які прибирають рутину: генератори, дашборди, експортери.</p>
          </article>
        </div>
      </section>

      <section className="cta">
        <div>
          <p className="eyebrow">Є ідея?</p>
          <h2>Давай зробимо щось корисне.</h2>
          <p>
            Напиши на{" "}
            <a href={`mailto:${settings.contact_email ?? ""}`}>{settings.contact_email ?? ""}</a>.
          </p>
        </div>
        <a className="button" href="/about">
          Про мене <Icon name="arrow" />
        </a>
      </section>
    </>
  );
}
