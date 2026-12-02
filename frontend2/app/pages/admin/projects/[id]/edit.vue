<script setup lang="ts">
import type { AdminProject } from "~/types";
import { adminProjectToValues } from "~/utils/format";

definePageMeta({ middleware: "admin" });

const route = useRoute();
const id = computed(() => String(route.params.id ?? ""));

const [{ data: project }, session] = await Promise.all([
  useAsyncData(`admin-project-${id.value}`, async () => {
    try {
      const result = await apiFetch<{ project: AdminProject }>(`/api/admin/projects/${id.value}`);
      return result.project;
    } catch {
      throw createError({ statusCode: 404, statusMessage: "Проєкт не знайдено." });
    }
  }),
  getSession(),
]);

const values = computed(() => adminProjectToValues(project.value!));

useSeo({ title: `Редагування: ${project.value!.title}`, noindex: true });
</script>

<template>
  <ProjectForm
    :values="values"
    :csrf="session.csrfToken"
    :editing="project"
    :action="`/api/admin/projects/${id}`"
  />
</template>
