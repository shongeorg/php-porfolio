<script setup lang="ts">
import type { PageMeta, Project } from "~/types";
import { formatDateTime } from "~/utils/format";

definePageMeta({ middleware: "admin" });

type ListResponse = { items: Project[]; meta: PageMeta; search: string };

const route = useRoute();
const search = computed(() => (typeof route.query.search === "string" ? route.query.search.trim() : ""));
const page = computed(() => (typeof route.query.page === "string" ? route.query.page : "1"));

const [{ data }, session] = await Promise.all([
  useAsyncData(
    "admin-projects",
    () => {
      const params = new URLSearchParams({ page: page.value, perPage: "8", search: search.value });
      return apiFetch<ListResponse>(`/api/admin/projects?${params.toString()}`);
    },
    { watch: [search, page] },
  ),
  getSession(),
]);

const projects = computed(() => data.value?.items ?? []);
const meta = computed(() => data.value?.meta);
const params = computed<Record<string, string | number>>(() => {
  const value: Record<string, string | number> = {};
  if (search.value) value.search = search.value;
  return value;
});

useSeo({ title: "Проєкти в адмінці", noindex: true });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Адмінка</p>
      <h1>Проєкти</h1>
      <p class="page-head__lead">Усього {{ meta?.total ?? 0 }}. Пошук і пагінація працюють на сервері.</p>
    </div>
    <div class="page-head__side">
      <a class="button" href="/admin/projects/new"><Icon name="plus" /> Новий проєкт</a>
    </div>
  </div>

  <div class="toolbar">
    <form class="search" action="/admin/projects" method="get" role="search">
      <label class="visually-hidden" for="admin-search">Пошук проєктів</label>
      <span class="search__icon"><Icon name="search" /></span>
      <input id="admin-search" type="search" name="search" :value="search" placeholder="Пошук за назвою або описом" />
      <button class="button button--small" type="submit">Знайти</button>
    </form>
    <a v-if="search" class="text-link text-link--muted" href="/admin/projects">Скинути</a>
  </div>

  <template v-if="projects.length && meta">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th>Проєкт</th>
            <th>Теги</th>
            <th>Статус</th>
            <th>Порядок</th>
            <th>Оновлено</th>
            <th><span class="visually-hidden">Дії</span></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in projects" :key="project.id">
            <td>
              <div class="table-project">
                <span class="table-project__thumb">
                  <img v-if="project.image" :src="project.image" alt="" width="44" height="44" loading="lazy" />
                  <template v-else>{{ project.title.slice(0, 1).toUpperCase() }}</template>
                </span>
                <span>
                  <a :href="`/admin/projects/${project.id}/edit`">{{ project.title }}</a>
                  <small>/{{ project.slug }}</small>
                </span>
              </div>
            </td>
            <td>
              <template v-if="project.tags.length">
                <span v-for="tag in project.tags.slice(0, 4)" :key="tag" class="mini-tag">{{ tag }}</span>
                <span v-if="project.tags.length > 4" class="mini-tag">+{{ project.tags.length - 4 }}</span>
              </template>
              <span v-else class="muted">—</span>
            </td>
            <td>
              <span v-if="project.is_active" class="status status--ok">Активний</span>
              <span v-else class="status status--muted">Чернетка</span>
              <span v-if="project.featured" class="status status--info">Вибірковий</span>
            </td>
            <td>{{ project.sort_order }}</td>
            <td><time :datetime="project.updated_at">{{ formatDateTime(project.updated_at) }}</time></td>
            <td>
              <div class="table__actions">
                <a class="icon-button" :href="`/projects/${project.slug}`" target="_blank" rel="noopener noreferrer" title="Переглянути"><Icon name="external" /></a>
                <a class="icon-button" :href="`/admin/projects/${project.id}/edit`" title="Редагувати"><Icon name="edit" /></a>
                <DeleteDialog :id="project.id" :title="project.title" :csrf="session.csrfToken" />
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <Pagination
      :page="meta.page"
      :per-page="meta.perPage"
      :total="meta.total"
      :total-pages="meta.totalPages"
      base-path="/admin/projects"
      :params="params"
    />
  </template>
  <EmptyState v-else title="Проєктів не знайдено" :text="search ? 'Спробуй інший запит.' : `Створи перший проєкт, щоб він з'явився на сайті.`">
    <a v-if="search" class="button button--ghost" href="/admin/projects">Усі проєкти</a>
    <a v-else class="button" href="/admin/projects/new">Новий проєкт</a>
  </EmptyState>
</template>
