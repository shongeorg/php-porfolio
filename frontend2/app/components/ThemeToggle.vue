<script setup lang="ts">
const props = withDefaults(defineProps<{ theme?: string; next?: string; csrf?: string }>(), {
  theme: "system",
  next: "/",
  csrf: "",
});

const order = ["system", "light", "dark"];
const upcoming = computed(() => order[(order.indexOf(props.theme) + 1) % order.length] ?? "system");
const iconName = computed(() => (props.theme === "light" ? "sun" : props.theme === "dark" ? "moon" : "monitor"));
const label = computed(() => (props.theme === "light" ? "Світла тема" : props.theme === "dark" ? "Темна тема" : "Системна тема"));
</script>

<template>
  <form class="theme-toggle" action="/api/theme" method="post">
    <input type="hidden" name="_csrf" :value="props.csrf" />
    <input type="hidden" name="next" :value="props.next" />
    <button type="submit" name="theme" :value="upcoming" class="icon-button" :title="`${label}. Перемкнути на ${upcoming}`">
      <Icon :name="iconName" />
      <span class="visually-hidden">Поточна тема: {{ label }}. Перемкнути</span>
    </button>
  </form>
</template>
