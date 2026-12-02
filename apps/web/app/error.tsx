"use client";

import { Icon } from "@portfolio/ui";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="not-found">
      <p className="eyebrow">500</p>
      <h1>Внутрішня помилка</h1>
      <p>Щось пішло не так. Спробуй оновити сторінку.</p>
      <div className="hero__actions">
        <button className="button" type="button" onClick={reset}>
          Спробувати ще раз <Icon name="arrow" />
        </button>
        <a className="button button--ghost" href="/">
          На головну
        </a>
      </div>
    </section>
  );
}
