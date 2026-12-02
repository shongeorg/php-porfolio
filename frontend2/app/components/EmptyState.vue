<script setup lang="ts">
defineProps<{ title: string; text: string }>();
</script>

<template>
  <div class="empty-state">
    <h2>{{ title }}</h2>
    <p>{{ text }}</p>
    <slot />
  </div>
</template>
