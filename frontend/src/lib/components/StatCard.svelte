<script lang="ts">
  import { compactNumber } from "$lib/format";

  export let label: string;
  export let value: number | string;
  export let hint = "";

  $: display = typeof value === "number" ? compactNumber(value) : value;
</script>

<div class="stat-card">
  <span class="stat-card__label">{label}</span>
  <strong class="stat-card__value">{display}</strong>
  {#if hint}<span class="stat-card__hint">{hint}</span>{/if}
</div>
