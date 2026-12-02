<script setup lang="ts">
import type { Project } from "~/types";
import { formatDate } from "~/utils/format";

const props = defineProps<{ project: Project }>();
</script>

<template>
  <article class="project-card">
    <a class="project-card__media" :href="`/projects/${props.project.slug}`" tabindex="-1" aria-hidden="true">
      <img v-if="props.project.image" :src="props.project.image" alt="" loading="lazy" width="640" height="360" />
      <span v-else class="project-card__initial" aria-hidden="true">{{ props.project.title.slice(0, 1).toUpperCase() }}</span>
    </a>
    <div class="project-card__body">
      <div class="project-card__meta">
        <span v-if="props.project.featured" class="badge badge--accent"><Icon name="star" /> Вибірковий</span>
        <time :datetime="props.project.created_at">{{ formatDate(props.project.created_at) }}</time>
      </div>
      <h3 class="project-card__title"><a :href="`/projects/${props.project.slug}`">{{ props.project.title }}</a></h3>
      <p class="project-card__text">{{ props.project.description }}</p>
      <ul v-if="props.project.tags.length" class="tag-list" aria-label="Технології">
        <li v-for="tag in props.project.tags.slice(0, 4)" :key="tag">{{ tag }}</li>
      </ul>
    </div>
  </article>
</template>
