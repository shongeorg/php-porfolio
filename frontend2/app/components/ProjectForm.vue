<script setup lang="ts">
import type { AdminProject, ProjectFormValues } from "~/types";
import { safeHref } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    values: ProjectFormValues;
    errors?: string[];
    csrf?: string;
    editing?: AdminProject | null;
    action?: string;
  }>(),
  { errors: () => [], csrf: "", editing: null, action: "/admin/projects" },
);

const formEl = ref<HTMLFormElement | null>(null);
const localValues = ref<ProjectFormValues>({ ...props.values });
const localErrors = ref<string[]>([...props.errors]);
const busy = ref(false);

watch(
  () => props.values,
  (value) => {
    localValues.value = { ...value };
  },
);
watch(
  () => props.errors,
  (value) => {
    localErrors.value = [...value];
  },
);

const isEdit = computed(() => props.editing !== null);

async function submit(): Promise<void> {
  if (!formEl.value || busy.value) return;
  busy.value = true;
  localErrors.value = [];
  try {
    const result = await $fetch<{ notice?: string }>(props.action, {
      method: "POST",
      body: new FormData(formEl.value),
    });
    await navigateTo(`/admin/projects?notice=${encodeURIComponent(result.notice ?? "Проєкт збережено.")}`);
  } catch (cause) {
    const data = (cause as { data?: { errors?: string[]; message?: string; values?: Partial<ProjectFormValues> } }).data;
    localErrors.value = data?.errors?.length ? data.errors : [data?.message ?? "Не вдалося зберегти проєкт."];
    if (data?.values) localValues.value = { ...localValues.value, ...data.values };
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">{{ isEdit ? "Редагування" : "Створення" }}</p>
      <h1>{{ isEdit ? props.editing?.title : "Новий проєкт" }}</h1>
      <p class="page-head__lead">Поля з <span class="required">*</span> обов'язкові. Зображення до 5 МБ.</p>
    </div>
    <div class="page-head__side"><a class="button button--ghost" href="/admin/projects">← До списку</a></div>
  </div>

  <div v-if="localErrors.length" class="flash flash--error" role="alert">
    <Icon name="close" />
    <div>
      <strong>Перевір форму:</strong>
      <ul><li v-for="error in localErrors" :key="error">{{ error }}</li></ul>
    </div>
  </div>

  <form ref="formEl" class="form form--wide" :action="props.action" method="post" enctype="multipart/form-data" @submit.prevent="submit">
    <input type="hidden" name="_csrf" :value="props.csrf" />
    <div class="form-grid">
      <div class="field field--span">
        <label for="title">Назва <span class="required">*</span></label>
        <input id="title" v-model="localValues.title" name="title" required maxlength="120" />
      </div>
      <div class="field">
        <label for="slug">Slug</label>
        <input id="slug" v-model="localValues.slug" name="slug" maxlength="120" placeholder="авто з назви" />
        <span class="field__hint">Латиницею, через дефіс. Порожнє — згенерується автоматично.</span>
      </div>
      <div class="field">
        <label for="sort_order">Порядок</label>
        <input id="sort_order" v-model.number="localValues.sort_order" name="sort_order" type="number" step="1" />
        <span class="field__hint">Менше число — вище у списку.</span>
      </div>
      <div class="field field--span">
        <label for="description">Опис <span class="required">*</span></label>
        <textarea id="description" v-model="localValues.description" name="description" rows="7" required maxlength="4000" />
        <span class="field__hint">Порожній рядок між абзацами створить новий параграф.</span>
      </div>
      <div class="field">
        <label for="url">Демо-URL</label>
        <input id="url" v-model="localValues.url" name="url" type="url" placeholder="https://" />
      </div>
      <div class="field">
        <label for="repo_url">Репозиторій</label>
        <input id="repo_url" v-model="localValues.repo_url" name="repo_url" type="url" placeholder="https://github.com/..." />
      </div>
      <div class="field field--span">
        <label for="tags">Теги</label>
        <input id="tags" v-model="localValues.tags" name="tags" placeholder="TypeScript, Bun, SQLite" maxlength="300" />
        <span class="field__hint">Через кому, до 12 тегів.</span>
      </div>
      <div class="field field--span">
        <label for="image">Зображення</label>
        <input id="image" name="image" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" />
        <div v-if="localValues.image" class="image-preview">
          <img :src="safeHref(localValues.image, '')" alt="Поточне зображення" width="320" height="180" />
          <label class="checkbox"><input type="checkbox" name="remove_image" value="1" /> Прибрати зображення</label>
        </div>
      </div>
    </div>
    <div class="check-row">
      <label class="checkbox"><input v-model="localValues.featured" type="checkbox" name="featured" value="1" /> Вибірковий проєкт</label>
      <label class="checkbox"><input v-model="localValues.is_active" type="checkbox" name="is_active" value="1" /> Показувати на сайті</label>
    </div>
    <div class="form__actions">
      <button class="button" type="submit" :disabled="busy">{{ isEdit ? "Зберегти зміни" : "Створити проєкт" }} <Icon name="check" /></button>
      <a class="button button--ghost" href="/admin/projects">Скасувати</a>
      <a v-if="isEdit && props.editing" class="text-link" :href="`/projects/${props.editing.slug}`" target="_blank" rel="noopener noreferrer">Переглянути <Icon name="external" /></a>
    </div>
  </form>
</template>
