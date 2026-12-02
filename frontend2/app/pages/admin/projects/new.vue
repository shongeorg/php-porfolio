<script setup lang="ts">
import { emptyProjectValues } from "~/utils/format";

definePageMeta({ middleware: "admin" });

const session = await getSession();
const values = emptyProjectValues();

useSeo({ title: "Новий проєкт", noindex: true });
</script>

<template>
  <ProjectForm :values="values" :csrf="session.csrfToken" action="/api/admin/projects" />
</template>
