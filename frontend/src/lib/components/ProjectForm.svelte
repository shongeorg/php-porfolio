<script lang="ts">
  import type { AdminProject, ProjectFormValues } from "$lib/types";
  import { safeHref } from "$lib/format";
  import Icon from "./Icon.svelte";

  export let values: ProjectFormValues;
  export let errors: string[] = [];
  export let csrf = "";
  export let editing: AdminProject | null = null;
  export let action = "/admin/projects/new";

  $: isEdit = editing !== null;
</script>

<div class="page-head">
  <div>
    <p class="eyebrow">{isEdit ? "Редагування" : "Створення"}</p>
    <h1>{isEdit ? editing?.title : "Новий проєкт"}</h1>
    <p class="page-head__lead">Поля з <span class="required">*</span> обов'язкові. Зображення до 5 МБ.</p>
  </div>
  <div class="page-head__side"><a class="button button--ghost" href="/admin/projects">← До списку</a></div>
</div>

{#if errors.length}
  <div class="flash flash--error" role="alert">
    <Icon name="close" />
    <div>
      <strong>Перевір форму:</strong>
      <ul>{#each errors as error}<li>{error}</li>{/each}</ul>
    </div>
  </div>
{/if}

<form class="form form--wide" action={action} method="post" enctype="multipart/form-data">
  <input type="hidden" name="_csrf" value={csrf} />
  <div class="form-grid">
    <div class="field field--span">
      <label for="title">Назва <span class="required">*</span></label>
      <input id="title" name="title" value={values.title} required maxlength="120" />
    </div>
    <div class="field">
      <label for="slug">Slug</label>
      <input id="slug" name="slug" value={values.slug} maxlength="120" placeholder="авто з назви" />
      <span class="field__hint">Латиницею, через дефіс. Порожнє — згенерується автоматично.</span>
    </div>
    <div class="field">
      <label for="sort_order">Порядок</label>
      <input id="sort_order" name="sort_order" type="number" step="1" value={values.sort_order} />
      <span class="field__hint">Менше число — вище у списку.</span>
    </div>
    <div class="field field--span">
      <label for="description">Опис <span class="required">*</span></label>
      <textarea id="description" name="description" rows="7" required maxlength="4000">{values.description}</textarea>
      <span class="field__hint">Порожній рядок між абзацами створить новий параграф.</span>
    </div>
    <div class="field">
      <label for="url">Демо-URL</label>
      <input id="url" name="url" type="url" value={values.url} placeholder="https://" />
    </div>
    <div class="field">
      <label for="repo_url">Репозиторій</label>
      <input id="repo_url" name="repo_url" type="url" value={values.repo_url} placeholder="https://github.com/..." />
    </div>
    <div class="field field--span">
      <label for="tags">Теги</label>
      <input id="tags" name="tags" value={values.tags} placeholder="TypeScript, Bun, SQLite" maxlength="300" />
      <span class="field__hint">Через кому, до 12 тегів.</span>
    </div>
    <div class="field field--span">
      <label for="image">Зображення</label>
      <input id="image" name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" />
      {#if values.image}
        <div class="image-preview">
          <img src={safeHref(values.image, "")} alt="Поточне зображення" width="320" height="180" />
          <label class="checkbox"><input type="checkbox" name="remove_image" value="1" /> Прибрати зображення</label>
        </div>
      {/if}
    </div>
  </div>
  <div class="check-row">
    <label class="checkbox"><input type="checkbox" name="featured" value="1" checked={values.featured} /> Вибірковий проєкт</label>
    <label class="checkbox"><input type="checkbox" name="is_active" value="1" checked={values.is_active} /> Показувати на сайті</label>
  </div>
  <div class="form__actions">
    <button class="button" type="submit">{isEdit ? "Зберегти зміни" : "Створити проєкт"} <Icon name="check" /></button>
    <a class="button button--ghost" href="/admin/projects">Скасувати</a>
    {#if isEdit && editing}
      <a class="text-link" href={`/projects/${editing.slug}`} target="_blank" rel="noopener noreferrer">Переглянути <Icon name="external" /></a>
    {/if}
  </div>
</form>
