<script lang="ts">
  export let title: string;
  export let text: string;
</script>

<div class="empty-state">
  <h2>{title}</h2>
  <p>{text}</p>
  <slot />
</div>
