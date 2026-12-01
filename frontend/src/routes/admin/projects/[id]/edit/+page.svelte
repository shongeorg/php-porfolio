<script lang="ts">
  import ProjectForm from "$lib/components/ProjectForm.svelte";
  import Seo from "$lib/components/Seo.svelte";

  export let data;
  export let form;
</script>

<Seo title={`Редагування: ${data.project.title}`} noindex />

<ProjectForm
  values={form?.values ?? data.values}
  errors={form?.errors ?? []}
  csrf={data.csrfToken}
  editing={data.project}
  action={`/admin/projects/${data.project.id}/edit`}
/>
