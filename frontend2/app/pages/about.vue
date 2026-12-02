<script setup lang="ts">
import type { Stats } from "~/types";

type Health = { runtime: string };

const { data } = await useAsyncData("about", async () => {
  const [stats, health] = await Promise.all([apiFetch<Stats>("/api/stats"), apiFetch<Health>("/api/health")]);
  return { stats, health };
});

const site = useNuxtData<{ settings: Record<string, string> }>("site");
const settings = computed(() => site.data.value?.settings ?? {});
const stats = computed(() => data.value?.stats ?? { total: 0, active: 0, featured: 0 });
const health = computed(() => data.value?.health ?? { runtime: "Bun" });
const stack = ["TypeScript", "Bun", "Hono", "Drizzle", "SQLite", "Nuxt", "Vue", "HTML", "CSS", "Git", "REST", "Accessibility"];

useSeo({ title: "Про мене", description: settings.value.about_text ?? "" });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Про мене</p>
      <h1>{{ settings.owner_name ?? "Розробник" }}</h1>
      <p class="page-head__lead">{{ settings.owner_role ?? "" }}</p>
    </div>
  </div>
  <div class="about-grid">
    <section class="prose">
      <p>{{ settings.about_text ?? "" }}</p>
      <p>Цей сайт — навчальний проєкт: API працює на Hono, запити до SQLite будуються через Drizzle ORM, вхідні дані перевіряє Zod, а сторінки рендерить Nuxt на сервері.</p>
      <h2>Стек</h2>
      <ul class="tag-list tag-list--large"><li v-for="item in stack" :key="item">{{ item }}</li></ul>
    </section>
    <aside class="about-aside">
      <section class="panel">
        <h2>Контакти</h2>
        <p><a :href="`mailto:${settings.contact_email ?? ''}`">{{ settings.contact_email ?? "" }}</a></p>
        <p v-if="settings.github_username">
          <a :href="`https://github.com/${settings.github_username}`" target="_blank" rel="noopener noreferrer"><Icon name="github" /> @{{ settings.github_username }}</a>
        </p>
        <p class="muted">{{ settings.github_location ?? "" }}</p>
      </section>
      <section class="panel">
        <h2>Факти</h2>
        <dl class="meta-list">
          <div><dt>Проєктів у портфоліо</dt><dd>{{ stats.total }}</dd></div>
          <div><dt>Сервер</dt><dd>{{ health.runtime }}</dd></div>
          <div><dt>База</dt><dd>SQLite + Drizzle</dd></div>
          <div><dt>Фронтенд</dt><dd>Nuxt SSR</dd></div>
        </dl>
      </section>
    </aside>
  </div>
</template>
