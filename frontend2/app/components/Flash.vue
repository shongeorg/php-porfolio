<script setup lang="ts">
const route = useRoute();

const notice = computed(() => (typeof route.query.notice === "string" ? route.query.notice : ""));
const error = computed(() => (typeof route.query.error === "string" ? route.query.error : ""));
</script>

<template>
  <div v-if="notice" class="flash flash--success" role="status"><Icon name="check" /><span>{{ notice }}</span></div>
  <div v-if="error" class="flash flash--error" role="alert"><Icon name="close" /><span>{{ error }}</span></div>
</template>
