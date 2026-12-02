import { Icon } from "@portfolio/ui";

export default function NotFound() {
  return (
    <section className="not-found">
      <p className="eyebrow">404</p>
      <h1>Сторінку не знайдено</h1>
      <p>Можливо, посилання застаріле або сторінку перейменували.</p>
      <div className="hero__actions">
        <a className="button" href="/">
          На головну <Icon name="arrow" />
        </a>
        <a className="button button--ghost" href="/projects">
          Проєкти
        </a>
      </div>
    </section>
  );
}
