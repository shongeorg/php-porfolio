"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Icon } from "./icon";
import type { FormAction } from "./types";

export type SettingsFormProps = {
  values: Record<string, string>;
  csrf: string;
  action: FormAction;
};

export function SettingsForm({ values, csrf, action }: SettingsFormProps) {
  const [localValues, setLocalValues] = useState<Record<string, string>>({ ...values });
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();

  const update = (key: string, value: string): void => {
    setLocalValues((current) => ({ ...current, [key]: value }));
  };

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setErrors([]);
    startTransition(async () => {
      const result = await action(new FormData(form));
      if (!result) return;
      if (result.errors?.length) setErrors(result.errors);
      else if (result.message) setErrors([result.message]);
      if (result.values) {
        setLocalValues((current) => ({ ...current, ...(result.values as Record<string, string>) }));
      }
    });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Адмінка</p>
          <h1>Налаштування</h1>
          <p className="page-head__lead">Тексти сайту, контакти, GitHub і тема оформлення.</p>
        </div>
        <div className="page-head__side">
          <a className="button button--ghost" href="/">
            На сайт <Icon name="external" />
          </a>
        </div>
      </div>

      {errors.length ? (
        <div className="flash flash--error" role="alert">
          <Icon name="close" />
          <div>
            <strong>Перевір форму:</strong>
            <ul>
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <form className="form form--wide" method="post" onSubmit={submit}>
        <input type="hidden" name="_csrf" value={csrf} />

        <fieldset className="fieldset">
          <legend>Сайт</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="site_title">
                Назва сайту <span className="required">*</span>
              </label>
              <input
                id="site_title"
                name="site_title"
                required
                maxLength={80}
                value={localValues.site_title ?? ""}
                onChange={(event) => update("site_title", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="owner_role">Роль власника</label>
              <input
                id="owner_role"
                name="owner_role"
                maxLength={120}
                value={localValues.owner_role ?? ""}
                onChange={(event) => update("owner_role", event.target.value)}
              />
            </div>
            <div className="field field--span">
              <label htmlFor="site_tagline">Слоган</label>
              <input
                id="site_tagline"
                name="site_tagline"
                maxLength={160}
                value={localValues.site_tagline ?? ""}
                onChange={(event) => update("site_tagline", event.target.value)}
              />
            </div>
            <div className="field field--span">
              <label htmlFor="site_description">SEO-опис</label>
              <textarea
                id="site_description"
                name="site_description"
                rows={3}
                maxLength={300}
                value={localValues.site_description ?? ""}
                onChange={(event) => update("site_description", event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Власник</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="owner_name">Ім&apos;я</label>
              <input
                id="owner_name"
                name="owner_name"
                maxLength={80}
                value={localValues.owner_name ?? ""}
                onChange={(event) => update("owner_name", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="contact_email">Email</label>
              <input
                id="contact_email"
                name="contact_email"
                type="email"
                maxLength={200}
                value={localValues.contact_email ?? ""}
                onChange={(event) => update("contact_email", event.target.value)}
              />
            </div>
            <div className="field field--span">
              <label htmlFor="about_text">Текст «Про мене»</label>
              <textarea
                id="about_text"
                name="about_text"
                rows={6}
                maxLength={2000}
                value={localValues.about_text ?? ""}
                onChange={(event) => update("about_text", event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>GitHub</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="github_username">GitHub-нік</label>
              <input
                id="github_username"
                name="github_username"
                maxLength={60}
                value={localValues.github_username ?? ""}
                onChange={(event) => update("github_username", event.target.value)}
              />
              <span className="field__hint">Лише латиниця, цифри та дефіс.</span>
            </div>
            <div className="field">
              <label htmlFor="github_location">Локація</label>
              <input
                id="github_location"
                name="github_location"
                maxLength={80}
                value={localValues.github_location ?? ""}
                onChange={(event) => update("github_location", event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend>Оформлення</legend>
          <div className="form-grid">
            <div className="field">
              <label htmlFor="theme">Тема за замовчуванням</label>
              <select
                id="theme"
                name="theme"
                value={localValues.theme ?? "system"}
                onChange={(event) => update("theme", event.target.value)}
              >
                <option value="system">Системна</option>
                <option value="light">Світла</option>
                <option value="dark">Темна</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="accent_text">Акцентний колір</label>
              <div className="color-field">
                <input
                  id="accent_text"
                  name="accent_text"
                  type="color"
                  value={localValues.accent ?? "#e8572a"}
                  onChange={(event) => update("accent", event.target.value)}
                />
                <input
                  name="accent"
                  maxLength={7}
                  aria-label="Акцентний колір у форматі HEX"
                  value={localValues.accent ?? "#e8572a"}
                  onChange={(event) => update("accent", event.target.value)}
                />
              </div>
              <span className="field__hint">Формат #rrggbb.</span>
            </div>
          </div>
        </fieldset>

        <div className="form__actions">
          <button className="button" type="submit" disabled={pending}>
            Зберегти <Icon name="check" />
          </button>
          <a className="button button--ghost" href="/admin">
            Скасувати
          </a>
        </div>
      </form>
    </>
  );
}
