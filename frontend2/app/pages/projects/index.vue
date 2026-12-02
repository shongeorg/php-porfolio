<script setup lang="ts">
import type { PageMeta, Project } from "~/types";
import { queryString } from "~/utils/format";

type ListResponse = {
  data: Project[];
  tags: string[];
  meta: PageMeta & { filters: { search: string; tag: string; featured: boolean } };
};

const route = useRoute();
const search = computed(() => (typeof route.query.search === "string" ? route.query.search.trim() : ""));
const tag = computed(() => (typeof route.query.tag === "string" ? route.query.tag.trim() : ""));
const page = computed(() => (typeof route.query.page === "string" ? route.query.page : "1"));

const { data } = await useAsyncData(
  "projects",
  () => {
    const params = new URLSearchParams({ page: page.value, perPage: "9", search: search.value, tag: tag.value });
    return apiFetch<ListResponse>(`/api/projects?${params.toString()}`);
  },
  { watch: [search, tag, page] },
);

const projects = computed(() => data.value?.data ?? []);
const tags = computed(() => data.value?.tags ?? []);
const meta = computed(() => data.value?.meta);
const params = computed(() => ({ ...(search.value ? { search: search.value } : {}), ...(tag.value ? { tag: tag.value } : {}) }));

useSeo({ title: "Проєкти", description: "Список проєктів із пошуком, фільтрами та пагінацією." });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Портфоліо</p>
      <h1>Проєкти</h1>
      <p class="page-head__lead">Усього {{ meta?.total ?? 0 }} проєктів. Пошук, фільтри за технологіями та пагінація — усе на сервері.</p>
    </div>
    <div class="page-head__side">
      <a class="button button--ghost" href="/api/projects?page=1&perPage=9">JSON API <Icon name="external" /></a>
    </div>
  </div>

  <div class="toolbar">
    <form class="search" action="/projects" method="get" role="search">
      <label class="visually-hidden" for="project-search">Пошук проєктів</label>
      <span class="search__icon"><Icon name="search" /></span>
      <input id="project-search" type="search" name="search" :value="search" placeholder="Пошук за назвою або описом" />
      <input v-if="tag" type="hidden" name="tag" :value="tag" />
      <button class="button button--small" type="submit">Знайти</button>
    </form>
    <a v-if="search || tag" class="text-link text-link--muted" href="/projects">Скинути фільтри</a>
  </div>

  <div v-if="tags.length" class="chip-row" aria-label="Фільтр за технологіями">
    <a
      v-for="item in tags"
      :key="item"
      :class="['chip', { 'chip--active': tag === item }]"
      :href="`/projects${queryString({ tag: item, search })}`"
    >{{ item }}</a>
  </div>

  <template v-if="projects.length && meta">
    <div class="project-grid">
      <ProjectCard v-for="project in projects" :key="project.id" :project="project" />
    </div>
    <Pagination
      :page="meta.page"
      :per-page="meta.perPage"
      :total="meta.total"
      :total-pages="meta.totalPages"
      base-path="/projects"
      :params="params"
    />
  </template>
  <EmptyState v-else title="Нічого не знайдено" text="Спробуй інший запит або скинь фільтри.">
    <a class="button button--ghost" href="/projects">Усі проєкти</a>
  </EmptyState>
</template>
