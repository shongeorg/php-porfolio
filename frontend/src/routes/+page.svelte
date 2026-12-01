<script lang="ts">
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Icon from "$lib/components/Icon.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import Seo from "$lib/components/Seo.svelte";

  export let data;

  $: settings = data.settings ?? {};
  $: cards = data.featured.length ? data.featured : data.latest;
</script>

<Seo title={settings.site_title ?? "Bun Portfolio"} />

<section class="hero">
  <div class="hero__content">
    <p class="eyebrow">Привіт, я {settings.owner_name ?? "Розробник"}</p>
    <h1 class="hero__title">{settings.owner_role ?? "Full-stack розробник"}, який будує <span class="accent">швидкі</span> речі для вебу.</h1>
    <p class="hero__lead">{settings.site_tagline ?? ""}. {settings.about_text ?? ""}</p>
    <div class="hero__actions">
      <a class="button" href="/projects">Дивитися проєкти <Icon name="arrow" /></a>
      {#if settings.github_username}
        <a class="button button--ghost" href="/github"><Icon name="github" /> GitHub</a>
      {/if}
    </div>
    <dl class="hero__stats">
      <div><dt>Проєктів</dt><dd>{data.stats.total}</dd></div>
      <div><dt>Активних</dt><dd>{data.stats.active}</dd></div>
      <div><dt>Вибіркових</dt><dd>{data.stats.featured}</dd></div>
    </dl>
  </div>
  <div class="hero__aside">
    <div class="hero-card">
      <span class="hero-card__label">Зараз</span>
      <p>Пишу на TypeScript, будую API на Elysia та рендерю інтерфейси через SvelteKit.</p>
      <ul class="hero-card__list">
        <li><Icon name="check" /> Elysia + Zod + OpenAPI</li>
        <li><Icon name="check" /> Drizzle ORM і SQLite</li>
        <li><Icon name="check" /> SvelteKit SSR і JWT-сесії</li>
      </ul>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="featured-title">
  <div class="section__head">
    <div>
      <p class="eyebrow">Портфоліо</p>
      <h2 id="featured-title">Вибрані проєкти</h2>
    </div>
    <a class="text-link" href="/projects">Усі проєкти <Icon name="arrow" /></a>
  </div>
  {#if cards.length}
    <div class="project-grid">
      {#each cards as project (project.id)}<ProjectCard {project} />{/each}
    </div>
  {:else}
    <EmptyState title="Поки що порожньо" text="Додай перший проєкт в адмінці — він з'явиться тут." />
  {/if}
</section>

<section class="section" aria-labelledby="stack-title">
  <div class="section__head">
    <div>
      <p class="eyebrow">Підхід</p>
      <h2 id="stack-title">Що я роблю</h2>
    </div>
  </div>
  <div class="feature-grid">
    <article class="feature">
      <span class="feature__icon">01</span>
      <h3>Серверна частина</h3>
      <p>API на Elysia, типізовані запити через Drizzle ORM, SQLite та валідація Zod.</p>
    </article>
    <article class="feature">
      <span class="feature__icon">02</span>
      <h3>Інтерфейси</h3>
      <p>SvelteKit з серверним рендерингом, семантичний HTML і адаптивні компоненти.</p>
    </article>
    <article class="feature">
      <span class="feature__icon">03</span>
      <h3>Інструменти</h3>
      <p>Невеликі утиліти, які прибирають рутину: генератори, дашборди, експортери.</p>
    </article>
  </div>
</section>

<section class="cta">
  <div>
    <p class="eyebrow">Є ідея?</p>
    <h2>Давай зробимо щось корисне.</h2>
    <p>Напиши на <a href={`mailto:${settings.contact_email ?? ""}`}>{settings.contact_email ?? ""}</a>.</p>
  </div>
  <a class="button" href="/about">Про мене <Icon name="arrow" /></a>
</section>
