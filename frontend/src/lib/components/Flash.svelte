<script lang="ts">
  import { page } from "$app/stores";
  import Icon from "./Icon.svelte";

  $: notice = $page.url.searchParams.get("notice");
  $: error = $page.url.searchParams.get("error");
</script>

{#if notice}
  <div class="flash flash--success" role="status"><Icon name="check" /><span>{notice}</span></div>
{/if}
{#if error}
  <div class="flash flash--error" role="alert"><Icon name="close" /><span>{error}</span></div>
{/if}
