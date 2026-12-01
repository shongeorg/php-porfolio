<script lang="ts">
  import Icon from "$lib/components/Icon.svelte";
  import Seo from "$lib/components/Seo.svelte";

  export let data;
  export let form;

  $: values = { ...data.values, ...(form?.values ?? {}) };
  $: errors = form?.errors ?? [];
</script>

<Seo title="Налаштування" noindex />

<div class="page-head">
  <div>
    <p class="eyebrow">Адмінка</p>
    <h1>Налаштування</h1>
    <p class="page-head__lead">Тексти сайту, контакти, GitHub і тема оформлення.</p>
  </div>
  <div class="page-head__side"><a class="button button--ghost" href="/">На сайт <Icon name="external" /></a></div>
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

<form class="form form--wide" action="/admin/settings" method="post">
  <input type="hidden" name="_csrf" value={data.session.csrfToken} />

  <fieldset class="fieldset">
    <legend>Сайт</legend>
    <div class="form-grid">
      <div class="field">
        <label for="site_title">Назва сайту <span class="required">*</span></label>
        <input id="site_title" name="site_title" value={values.site_title ?? ""} required maxlength="80" />
      </div>
      <div class="field">
        <label for="owner_role">Роль власника</label>
        <input id="owner_role" name="owner_role" value={values.owner_role ?? ""} maxlength="120" />
      </div>
      <div class="field field--span">
        <label for="site_tagline">Слоган</label>
        <input id="site_tagline" name="site_tagline" value={values.site_tagline ?? ""} maxlength="160" />
      </div>
      <div class="field field--span">
        <label for="site_description">SEO-опис</label>
        <textarea id="site_description" name="site_description" rows="3" maxlength="300">{values.site_description ?? ""}</textarea>
      </div>
    </div>
  </fieldset>

  <fieldset class="fieldset">
    <legend>Власник</legend>
    <div class="form-grid">
      <div class="field">
        <label for="owner_name">Ім'я</label>
        <input id="owner_name" name="owner_name" value={values.owner_name ?? ""} maxlength="80" />
      </div>
      <div class="field">
        <label for="contact_email">Email</label>
        <input id="contact_email" name="contact_email" type="email" value={values.contact_email ?? ""} maxlength="200" />
      </div>
      <div class="field field--span">
        <label for="about_text">Текст «Про мене»</label>
        <textarea id="about_text" name="about_text" rows="6" maxlength="2000">{values.about_text ?? ""}</textarea>
      </div>
    </div>
  </fieldset>

  <fieldset class="fieldset">
    <legend>GitHub</legend>
    <div class="form-grid">
      <div class="field">
        <label for="github_username">GitHub-нік</label>
        <input id="github_username" name="github_username" value={values.github_username ?? ""} maxlength="60" />
        <span class="field__hint">Лише латиниця, цифри та дефіс.</span>
      </div>
      <div class="field">
        <label for="github_location">Локація</label>
        <input id="github_location" name="github_location" value={values.github_location ?? ""} maxlength="80" />
      </div>
    </div>
  </fieldset>

  <fieldset class="fieldset">
    <legend>Оформлення</legend>
    <div class="form-grid">
      <div class="field">
        <label for="theme">Тема за замовчуванням</label>
        <select id="theme" name="theme">
          <option value="system" selected={values.theme === "system"}>Системна</option>
          <option value="light" selected={values.theme === "light"}>Світла</option>
          <option value="dark" selected={values.theme === "dark"}>Темна</option>
        </select>
      </div>
      <div class="field">
        <label for="accent_text">Акцентний колір</label>
        <div class="color-field">
          <input id="accent_text" name="accent_text" type="color" value={values.accent ?? "#e8572a"} />
          <input name="accent" value={values.accent ?? "#e8572a"} maxlength="7" aria-label="Акцентний колір у форматі HEX" />
        </div>
        <span class="field__hint">Формат #rrggbb.</span>
      </div>
    </div>
  </fieldset>

  <div class="form__actions">
    <button class="button" type="submit">Зберегти <Icon name="check" /></button>
    <a class="button button--ghost" href="/admin">Скасувати</a>
  </div>
</form>
