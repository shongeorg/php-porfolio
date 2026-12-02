<script setup lang="ts">
const props = defineProps<{ error: { statusCode?: number; statusMessage?: string; message?: string } }>();

const status = computed(() => props.error.statusCode ?? 500);
const message = computed(() => props.error.message ?? "Щось пішло не так.");
</script>

<template>
  <section class="not-found">
    <p class="eyebrow">{{ status }}</p>
    <h1>{{ status === 404 ? "Сторінку не знайдено" : "Внутрішня помилка" }}</h1>
    <p>{{ status === 404 ? "Можливо, посилання застаріле або сторінку перейменували." : message }}</p>
    <div class="hero__actions">
      <a class="button" href="/">На головну <Icon name="arrow" /></a>
      <a class="button button--ghost" href="/projects">Проєкти</a>
    </div>
  </section>
</template>
