<script setup lang="ts">
import type { Project } from "~/types";
import { formatDate, safeHref, splitParagraphs } from "~/utils/format";

type DetailResponse = { data: Project; related: Project[] };

const route = useRoute();
const slug = computed(() => String(route.params.slug ?? ""));

const { data } = await useAsyncData(`project-${slug.value}`, async () => {
  try {
    return await apiFetch<DetailResponse>(`/api/projects/${encodeURIComponent(slug.value)}`);
  } catch {
    throw createError({ statusCode: 404, statusMessage: "Проєкт не знайдено." });
  }
});

const project = computed(() => data.value!.data);
const related = computed(() => data.value?.related ?? []);
const paragraphs = computed(() => splitParagraphs(project.value.description));

useSeo({
  title: project.value.title,
  description: project.value.description,
  path: `/projects/${project.value.slug}`,
  ogType: "article",
});
</script>

<template>
  <article class="project-detail">
    <nav class="breadcrumbs" aria-label="Навігаційний ланцюжок">
      <a href="/">Головна</a><span aria-hidden="true">/</span><a href="/projects">Проєкти</a><span aria-hidden="true">/</span><span aria-current="page">{{ project.title }}</span>
    </nav>
    <header class="project-detail__head">
      <div>
        <p class="eyebrow">{{ project.featured ? "Вибірковий проєкт" : "Проєкт" }}</p>
        <h1>{{ project.title }}</h1>
        <p class="project-detail__meta">Оновлено {{ formatDate(project.updated_at) }}</p>
      </div>
      <div class="project-detail__actions">
        <a v-if="project.url" class="button" :href="safeHref(project.url)" target="_blank" rel="noopener noreferrer">Демо <Icon name="external" /></a>
        <a v-if="project.repo_url" class="button button--ghost" :href="safeHref(project.repo_url)" target="_blank" rel="noopener noreferrer"><Icon name="github" /> Код</a>
      </div>
    </header>
    <div v-if="project.image" class="project-detail__media">
      <img :src="safeHref(project.image, '')" :alt="project.title" width="1200" height="675" />
    </div>
    <div class="project-detail__grid">
      <div class="prose">
        <template v-if="paragraphs.length">
          <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
        </template>
        <p v-else>Опис ще не додано.</p>
      </div>
      <aside class="project-aside">
        <div v-if="project.tags.length">
          <h2>Технології</h2>
          <ul class="tag-list"><li v-for="tag in project.tags" :key="tag">{{ tag }}</li></ul>
        </div>
        <dl class="meta-list">
          <div><dt>Створено</dt><dd>{{ formatDate(project.created_at) }}</dd></div>
          <div><dt>Оновлено</dt><dd>{{ formatDate(project.updated_at) }}</dd></div>
          <div><dt>Статус</dt><dd>{{ project.is_active ? "Активний" : "Чернетка" }}</dd></div>
        </dl>
        <a class="text-link" href="/projects">← Усі проєкти</a>
      </aside>
    </div>
  </article>

  <section v-if="related.length" class="section" aria-labelledby="related-title">
    <div class="section__head"><div><p class="eyebrow">Далі</p><h2 id="related-title">Схожі проєкти</h2></div></div>
    <div class="project-grid">
      <ProjectCard v-for="item in related" :key="item.id" :project="item" />
    </div>
  </section>
</template>
