<script setup lang="ts">
import type { Activity, AdminProject, Stats } from "~/types";
import { formatDateTime } from "~/utils/format";

definePageMeta({ middleware: "admin" });

type Dashboard = {
  stats: Stats & { activity: number };
  latest: AdminProject[];
  activity: Activity[];
};

const { data } = await useAsyncData("admin-dashboard", () => apiFetch<Dashboard>("/api/admin/dashboard"));

const stats = computed(() => data.value?.stats ?? { total: 0, active: 0, featured: 0, activity: 0 });
const latest = computed(() => data.value?.latest ?? []);
const activity = computed(() => data.value?.activity ?? []);

useSeo({ title: "Панель", noindex: true });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Адмінка</p>
      <h1>Панель</h1>
      <p class="page-head__lead">Короткий огляд портфоліо, останні проєкти та журнал дій.</p>
    </div>
    <div class="page-head__side">
      <a class="button" href="/admin/projects/new"><Icon name="plus" /> Новий проєкт</a>
    </div>
  </div>

  <div class="stat-grid">
    <StatCard label="Усього проєктів" :value="stats.total" hint="у базі" />
    <StatCard label="Активних" :value="stats.active" hint="видно на сайті" />
    <StatCard label="Вибіркових" :value="stats.featured" hint="на головній" />
    <StatCard label="Записів журналу" :value="stats.activity" hint="історія дій" />
  </div>

  <div class="dashboard-grid">
    <section class="panel" aria-labelledby="latest-title">
      <div class="panel__head">
        <h2 id="latest-title">Останні проєкти</h2>
        <a class="text-link" href="/admin/projects">Усі <Icon name="arrow" /></a>
      </div>
      <div v-if="latest.length" class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Проєкт</th><th>Статус</th><th>Оновлено</th><th></th></tr>
          </thead>
          <tbody>
            <tr v-for="project in latest" :key="project.id">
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
                <span v-if="project.is_active" class="status status--ok">Активний</span>
                <span v-else class="status status--muted">Чернетка</span>
              </td>
              <td><time :datetime="project.updated_at">{{ formatDateTime(project.updated_at) }}</time></td>
              <td>
                <div class="table__actions">
                  <a class="icon-button" :href="`/admin/projects/${project.id}/edit`" title="Редагувати"><Icon name="edit" /></a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-else class="muted">Проєктів ще немає. <a href="/admin/projects/new">Створити перший</a>.</p>
    </section>

    <aside class="panel">
      <div class="panel__head">
        <h2>Останні дії</h2>
        <a class="text-link" href="/admin/activity">Журнал <Icon name="arrow" /></a>
      </div>
      <ol v-if="activity.length" class="timeline">
        <li v-for="entry in activity" :key="entry.id" class="timeline__item">
          <span class="timeline__dot" aria-hidden="true" />
          <div>
            <strong>{{ entry.action }}</strong>
            <span class="muted">{{ entry.actor }}{{ entry.details ? ` · ${entry.details}` : "" }}</span>
            <time :datetime="entry.created_at">{{ formatDateTime(entry.created_at) }}</time>
          </div>
        </li>
      </ol>
      <p v-else class="muted">Журнал порожній.</p>
    </aside>
  </div>
</template>
