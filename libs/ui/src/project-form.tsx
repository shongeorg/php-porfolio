"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { AdminProject, ProjectFormValues } from "@portfolio/contracts";
import { safeHref } from "@portfolio/utils";
import { Icon } from "./icon";
import type { FormAction } from "./types";

export type ProjectFormProps = {
  values: ProjectFormValues;
  csrf?: string;
  editing?: AdminProject | null;
  action: FormAction;
};

export function ProjectForm({ values, csrf = "", editing = null, action }: ProjectFormProps) {
  const [localValues, setLocalValues] = useState<ProjectFormValues>(values);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const isEdit = editing !== null;

  const update = <K extends keyof ProjectFormValues>(key: K, value: ProjectFormValues[K]): void => {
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
        setLocalValues((current) => ({ ...current, ...(result.values as Partial<ProjectFormValues>) }));
      }
    });
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">{isEdit ? "Редагування" : "Створення"}</p>
          <h1>{isEdit ? editing?.title : "Новий проєкт"}</h1>
          <p className="page-head__lead">
            Поля з <span className="required">*</span> обов&apos;язкові. Зображення до 5 МБ.
          </p>
        </div>
        <div className="page-head__side">
          <a className="button button--ghost" href="/admin/projects">
            ← До списку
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

      <form className="form form--wide" method="post" encType="multipart/form-data" onSubmit={submit}>
        <input type="hidden" name="_csrf" value={csrf} />
        <div className="form-grid">
          <div className="field field--span">
            <label htmlFor="title">
              Назва <span className="required">*</span>
            </label>
            <input
              id="title"
              name="title"
              required
              maxLength={120}
              value={localValues.title}
              onChange={(event) => update("title", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="slug">Slug</label>
            <input
              id="slug"
              name="slug"
              maxLength={120}
              placeholder="авто з назви"
              value={localValues.slug}
              onChange={(event) => update("slug", event.target.value)}
            />
            <span className="field__hint">Латиницею, через дефіс. Порожнє — згенерується автоматично.</span>
          </div>
          <div className="field">
            <label htmlFor="sort_order">Порядок</label>
            <input
              id="sort_order"
              name="sort_order"
              type="number"
              step={1}
              value={localValues.sort_order}
              onChange={(event) => update("sort_order", Number(event.target.value))}
            />
            <span className="field__hint">Менше число — вище у списку.</span>
          </div>
          <div className="field field--span">
            <label htmlFor="description">
              Опис <span className="required">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={7}
              required
              maxLength={4000}
              value={localValues.description}
              onChange={(event) => update("description", event.target.value)}
            />
            <span className="field__hint">Порожній рядок між абзацами створить новий параграф.</span>
          </div>
          <div className="field">
            <label htmlFor="url">Демо-URL</label>
            <input
              id="url"
              name="url"
              type="url"
              placeholder="https://"
              value={localValues.url}
              onChange={(event) => update("url", event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="repo_url">Репозиторій</label>
            <input
              id="repo_url"
              name="repo_url"
              type="url"
              placeholder="https://github.com/..."
              value={localValues.repo_url}
              onChange={(event) => update("repo_url", event.target.value)}
            />
          </div>
          <div className="field field--span">
            <label htmlFor="tags">Теги</label>
            <input
              id="tags"
              name="tags"
              placeholder="TypeScript, NestJS, SQLite"
              maxLength={300}
              value={localValues.tags}
              onChange={(event) => update("tags", event.target.value)}
            />
            <span className="field__hint">Через кому, до 12 тегів.</span>
          </div>
          <div className="field field--span">
            <label htmlFor="image">Зображення</label>
            <input id="image" name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" />
            {localValues.image ? (
              <div className="image-preview">
                <img src={safeHref(localValues.image, "")} alt="Поточне зображення" width={320} height={180} />
                <label className="checkbox">
                  <input type="checkbox" name="remove_image" value="1" /> Прибрати зображення
                </label>
              </div>
            ) : null}
          </div>
        </div>
        <div className="check-row">
          <label className="checkbox">
            <input
              type="checkbox"
              name="featured"
              value="1"
              checked={localValues.featured}
              onChange={(event) => update("featured", event.target.checked)}
            />{" "}
            Вибірковий проєкт
          </label>
          <label className="checkbox">
            <input
              type="checkbox"
              name="is_active"
              value="1"
              checked={localValues.is_active}
              onChange={(event) => update("is_active", event.target.checked)}
            />{" "}
            Показувати на сайті
          </label>
        </div>
        <div className="form__actions">
          <button className="button" type="submit" disabled={pending}>
            {isEdit ? "Зберегти зміни" : "Створити проєкт"} <Icon name="check" />
          </button>
          <a className="button button--ghost" href="/admin/projects">
            Скасувати
          </a>
          {isEdit && editing ? (
            <a className="text-link" href={`/projects/${editing.slug}`} target="_blank" rel="noopener noreferrer">
              Переглянути <Icon name="external" />
            </a>
          ) : null}
        </div>
      </form>
    </>
  );
}
