<script setup lang="ts">
import type { Project, Stats } from "~/types";

type ListResponse = { data: Project[] };

const { data } = await useAsyncData("home", async () => {
  const [featured, latest, stats] = await Promise.all([
    apiFetch<ListResponse>("/api/projects?featured=1&perPage=3&page=1"),
    apiFetch<ListResponse>("/api/projects?perPage=3&order=newest&page=1"),
    apiFetch<Stats>("/api/stats"),
  ]);
  return { featured: featured.data, latest: latest.data, stats };
});

const site = useNuxtData<{ settings: Record<string, string> }>("site");
const settings = computed(() => site.data.value?.settings ?? {});
const cards = computed(() => {
  const value = data.value;
  if (!value) return [];
  return value.featured.length ? value.featured : value.latest;
});
const stats = computed(() => data.value?.stats ?? { total: 0, active: 0, featured: 0 });

useSeo({ title: settings.value.site_title ?? "Bun Portfolio" });
</script>

<template>
  <section class="hero">
    <div class="hero__content">
      <p class="eyebrow">Привіт, я {{ settings.owner_name ?? "Розробник" }}</p>
      <h1 class="hero__title">{{ settings.owner_role ?? "Full-stack розробник" }}, який будує <span class="accent">швидкі</span> речі для вебу.</h1>
      <p class="hero__lead">{{ settings.site_tagline ?? "" }}. {{ settings.about_text ?? "" }}</p>
      <div class="hero__actions">
        <a class="button" href="/projects">Дивитися проєкти <Icon name="arrow" /></a>
        <a v-if="settings.github_username" class="button button--ghost" href="/github"><Icon name="github" /> GitHub</a>
      </div>
      <dl class="hero__stats">
        <div><dt>Проєктів</dt><dd>{{ stats.total }}</dd></div>
        <div><dt>Активних</dt><dd>{{ stats.active }}</dd></div>
        <div><dt>Вибіркових</dt><dd>{{ stats.featured }}</dd></div>
      </dl>
    </div>
    <div class="hero__aside">
      <div class="hero-card">
        <span class="hero-card__label">Зараз</span>
        <p>Пишу на TypeScript, будую API на Hono та рендерю інтерфейси через Nuxt.</p>
        <ul class="hero-card__list">
          <li><Icon name="check" /> Hono + Zod + OpenAPI</li>
          <li><Icon name="check" /> Drizzle ORM і SQLite</li>
          <li><Icon name="check" /> Nuxt SSR і JWT-сесії</li>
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
    <div v-if="cards.length" class="project-grid">
      <ProjectCard v-for="project in cards" :key="project.id" :project="project" />
    </div>
    <EmptyState v-else title="Поки що порожньо" text="Додай перший проєкт в адмінці — він з'явиться тут." />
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
        <p>API на Hono, типізовані запити через Drizzle ORM, SQLite та валідація Zod.</p>
      </article>
      <article class="feature">
        <span class="feature__icon">02</span>
        <h3>Інтерфейси</h3>
        <p>Nuxt із серверним рендерингом, семантичний HTML і адаптивні компоненти.</p>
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
      <p>Напиши на <a :href="`mailto:${settings.contact_email ?? ''}`">{{ settings.contact_email ?? "" }}</a>.</p>
    </div>
    <a class="button" href="/about">Про мене <Icon name="arrow" /></a>
  </section>
</template>
