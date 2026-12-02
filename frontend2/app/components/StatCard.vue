<script setup lang="ts">
import { compactNumber } from "~/utils/format";

const props = withDefaults(defineProps<{ label: string; value: number | string; hint?: string }>(), { hint: "" });
const display = computed(() => (typeof props.value === "number" ? compactNumber(props.value) : props.value));
</script>

<template>
  <div class="stat-card">
    <span class="stat-card__label">{{ props.label }}</span>
    <strong class="stat-card__value">{{ display }}</strong>
    <span v-if="props.hint" class="stat-card__hint">{{ props.hint }}</span>
  </div>
</template>
