<script setup lang="ts">
import { queryString } from "~/utils/format";

const props = withDefaults(
  defineProps<{
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
    basePath: string;
    params?: Record<string, string | number>;
  }>(),
  { params: () => ({}) },
);

type Slot = { gap: boolean; page: number };

const visible = computed(() =>
  [...new Set([1, props.totalPages, props.page, props.page - 1, props.page + 1])]
    .filter((item) => item >= 1 && item <= props.totalPages)
    .sort((a, b) => a - b),
);

const slots = computed<Slot[]>(() => {
  const out: Slot[] = [];
  let previous = 0;
  for (const item of visible.value) {
    if (previous && item - previous > 1) out.push({ gap: true, page: item });
    out.push({ gap: false, page: item });
    previous = item;
  }
  return out;
});

const linkParams = computed(() => ({ ...props.params, perPage: props.perPage }));
const prevHref = computed(() => props.basePath + queryString({ ...linkParams.value, page: props.page - 1 }));
const nextHref = computed(() => props.basePath + queryString({ ...linkParams.value, page: props.page + 1 }));
const pageHref = (page: number) => props.basePath + queryString({ ...linkParams.value, page });
</script>

<template>
  <nav v-if="props.totalPages > 1" class="pagination" aria-label="Пагінація">
    <p class="pagination__summary">Сторінка {{ props.page }} з {{ props.totalPages }} · усього {{ props.total }}</p>
    <ul class="pagination__list">
      <li v-if="props.page > 1"><a class="pagination__link pagination__link--nav" :href="prevHref" rel="prev">← Назад</a></li>
      <li v-else><span class="pagination__link pagination__link--disabled">← Назад</span></li>
      <template v-for="(slot, index) in slots" :key="`${slot.page}-${index}`">
        <li v-if="slot.gap"><span class="pagination__ellipsis">…</span></li>
        <li v-else>
          <a
            :class="['pagination__link', { 'is-current': slot.page === props.page }]"
            :href="pageHref(slot.page)"
            :aria-current="slot.page === props.page ? 'page' : undefined"
          >{{ slot.page }}</a>
        </li>
      </template>
      <li v-if="props.page < props.totalPages"><a class="pagination__link pagination__link--nav" :href="nextHref" rel="next">Далі →</a></li>
      <li v-else><span class="pagination__link pagination__link--disabled">Далі →</span></li>
    </ul>
  </nav>
</template>
