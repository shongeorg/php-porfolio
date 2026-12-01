<script lang="ts">
  import Icon from "$lib/components/Icon.svelte";
  import Seo from "$lib/components/Seo.svelte";

  export let data;

  $: settings = data.settings ?? {};
  $: stack = ["TypeScript", "Bun", "Elysia", "Drizzle", "SQLite", "SvelteKit", "HTML", "CSS", "Git", "REST", "Accessibility"];
</script>

<Seo title="Про мене" description={settings.about_text ?? ""} />

<div class="page-head">
  <div>
    <p class="eyebrow">Про мене</p>
    <h1>{settings.owner_name ?? "Розробник"}</h1>
    <p class="page-head__lead">{settings.owner_role ?? ""}</p>
  </div>
</div>
<div class="about-grid">
  <section class="prose">
    <p>{settings.about_text ?? ""}</p>
    <p>Цей сайт — навчальний проєкт: API працює на Elysia, запити до SQLite будуються через Drizzle ORM, вхідні дані перевіряє Zod, а сторінки рендерить SvelteKit на сервері.</p>
    <h2>Стек</h2>
    <ul class="tag-list tag-list--large">{#each stack as item}<li>{item}</li>{/each}</ul>
  </section>
  <aside class="about-aside">
    <section class="panel">
      <h2>Контакти</h2>
      <p><a href={`mailto:${settings.contact_email ?? ""}`}>{settings.contact_email ?? ""}</a></p>
      {#if settings.github_username}
        <p><a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noopener noreferrer"><Icon name="github" /> @{settings.github_username}</a></p>
      {/if}
      <p class="muted">{settings.github_location ?? ""}</p>
    </section>
    <section class="panel">
      <h2>Факти</h2>
      <dl class="meta-list">
        <div><dt>Проєктів у портфоліо</dt><dd>{data.stats.total}</dd></div>
        <div><dt>Сервер</dt><dd>{data.health.runtime}</dd></div>
        <div><dt>База</dt><dd>SQLite + Drizzle</dd></div>
        <div><dt>Фронтенд</dt><dd>SvelteKit SSR</dd></div>
      </dl>
    </section>
  </aside>
</div>
