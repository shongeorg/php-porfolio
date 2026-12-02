<script setup lang="ts">
definePageMeta({ middleware: "admin" });

const [{ data }, session] = await Promise.all([
  useAsyncData("admin-settings", async () => {
    try {
      return await apiFetch<{ values: Record<string, string> }>("/api/admin/settings");
    } catch {
      return { values: {} as Record<string, string> };
    }
  }),
  getSession(),
]);

const values = ref<Record<string, string>>({ ...(data.value?.values ?? {}) });
const errors = ref<string[]>([]);
const busy = ref(false);

async function submit(event: Event): Promise<void> {
  const form = event.target as HTMLFormElement;
  if (busy.value) return;
  busy.value = true;
  errors.value = [];
  try {
    const result = await $fetch<{ notice?: string }>("/api/admin/settings", {
      method: "POST",
      body: new FormData(form),
    });
    await navigateTo(`/admin/settings?notice=${encodeURIComponent(result.notice ?? "Налаштування збережено.")}`);
  } catch (cause) {
    const payload = (cause as { data?: { errors?: string[]; message?: string; values?: Record<string, string> } }).data;
    errors.value = payload?.errors?.length ? payload.errors : [payload?.message ?? "Не вдалося зберегти налаштування."];
    if (payload?.values) values.value = { ...values.value, ...payload.values };
  } finally {
    busy.value = false;
  }
}

useSeo({ title: "Налаштування", noindex: true });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Адмінка</p>
      <h1>Налаштування</h1>
      <p class="page-head__lead">Тексти сайту, контакти, GitHub і тема оформлення.</p>
    </div>
    <div class="page-head__side"><a class="button button--ghost" href="/">На сайт <Icon name="external" /></a></div>
  </div>

  <div v-if="errors.length" class="flash flash--error" role="alert">
    <Icon name="close" />
    <div>
      <strong>Перевір форму:</strong>
      <ul><li v-for="error in errors" :key="error">{{ error }}</li></ul>
    </div>
  </div>

  <form class="form form--wide" action="/api/admin/settings" method="post" @submit.prevent="submit">
    <input type="hidden" name="_csrf" :value="session.csrfToken" />

    <fieldset class="fieldset">
      <legend>Сайт</legend>
      <div class="form-grid">
        <div class="field">
          <label for="site_title">Назва сайту <span class="required">*</span></label>
          <input id="site_title" v-model="values.site_title" name="site_title" required maxlength="80" />
        </div>
        <div class="field">
          <label for="owner_role">Роль власника</label>
          <input id="owner_role" v-model="values.owner_role" name="owner_role" maxlength="120" />
        </div>
        <div class="field field--span">
          <label for="site_tagline">Слоган</label>
          <input id="site_tagline" v-model="values.site_tagline" name="site_tagline" maxlength="160" />
        </div>
        <div class="field field--span">
          <label for="site_description">SEO-опис</label>
          <textarea id="site_description" v-model="values.site_description" name="site_description" rows="3" maxlength="300" />
        </div>
      </div>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Власник</legend>
      <div class="form-grid">
        <div class="field">
          <label for="owner_name">Ім'я</label>
          <input id="owner_name" v-model="values.owner_name" name="owner_name" maxlength="80" />
        </div>
        <div class="field">
          <label for="contact_email">Email</label>
          <input id="contact_email" v-model="values.contact_email" name="contact_email" type="email" maxlength="200" />
        </div>
        <div class="field field--span">
          <label for="about_text">Текст «Про мене»</label>
          <textarea id="about_text" v-model="values.about_text" name="about_text" rows="6" maxlength="2000" />
        </div>
      </div>
    </fieldset>

    <fieldset class="fieldset">
      <legend>GitHub</legend>
      <div class="form-grid">
        <div class="field">
          <label for="github_username">GitHub-нік</label>
          <input id="github_username" v-model="values.github_username" name="github_username" maxlength="60" />
          <span class="field__hint">Лише латиниця, цифри та дефіс.</span>
        </div>
        <div class="field">
          <label for="github_location">Локація</label>
          <input id="github_location" v-model="values.github_location" name="github_location" maxlength="80" />
        </div>
      </div>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Оформлення</legend>
      <div class="form-grid">
        <div class="field">
          <label for="theme">Тема за замовчуванням</label>
          <select id="theme" v-model="values.theme" name="theme">
            <option value="system">Системна</option>
            <option value="light">Світла</option>
            <option value="dark">Темна</option>
          </select>
        </div>
        <div class="field">
          <label for="accent_text">Акцентний колір</label>
          <div class="color-field">
            <input id="accent_text" v-model="values.accent" name="accent_text" type="color" />
            <input v-model="values.accent" name="accent" maxlength="7" aria-label="Акцентний колір у форматі HEX" />
          </div>
          <span class="field__hint">Формат #rrggbb.</span>
        </div>
      </div>
    </fieldset>

    <div class="form__actions">
      <button class="button" type="submit" :disabled="busy">Зберегти <Icon name="check" /></button>
      <a class="button button--ghost" href="/admin">Скасувати</a>
    </div>
  </form>
</template>
