<script setup lang="ts">
import type { Activity, PageMeta } from "~/types";
import { formatDateTime } from "~/utils/format";

definePageMeta({ middleware: "admin" });

type ListResponse = { items: Activity[]; meta: PageMeta };

const route = useRoute();
const page = computed(() => (typeof route.query.page === "string" ? route.query.page : "1"));

const { data } = await useAsyncData(
  "admin-activity",
  () => apiFetch<ListResponse>(`/api/admin/activity?page=${page.value}&perPage=15`),
  { watch: [page] },
);

const items = computed(() => data.value?.items ?? []);
const meta = computed(() => data.value?.meta);

useSeo({ title: "Журнал дій", noindex: true });
</script>

<template>
  <div class="page-head">
    <div>
      <p class="eyebrow">Адмінка</p>
      <h1>Журнал дій</h1>
      <p class="page-head__lead">Усього {{ meta?.total ?? 0 }} записів. Найновіші — зверху.</p>
    </div>
  </div>

  <template v-if="items.length && meta">
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr><th>Час</th><th>Хто</th><th>Дія</th><th>Сутність</th><th>Деталі</th></tr>
        </thead>
        <tbody>
          <tr v-for="entry in items" :key="entry.id">
            <td><time :datetime="entry.created_at">{{ formatDateTime(entry.created_at) }}</time></td>
            <td>{{ entry.actor }}</td>
            <td>{{ entry.action }}</td>
            <td>
              <span v-if="entry.entity" class="mini-tag">{{ entry.entity }}{{ entry.entity_id ? ` #${entry.entity_id}` : "" }}</span>
              <span v-else class="muted">—</span>
            </td>
            <td>{{ entry.details || "—" }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <Pagination
      :page="meta.page"
      :per-page="meta.perPage"
      :total="meta.total"
      :total-pages="meta.totalPages"
      base-path="/admin/activity"
    />
  </template>
  <EmptyState v-else title="Журнал порожній" text="Дії в адмінці з'являться тут автоматично." />
</template>
