<script lang="ts">
  import { queryString } from "$lib/format";

  export let page: number;
  export let perPage: number;
  export let total: number;
  export let totalPages: number;
  export let basePath: string;
  export let params: Record<string, string | number> = {};

  type Slot = { gap: boolean; page: number };

  $: visible = [...new Set([1, totalPages, page, page - 1, page + 1])]
    .filter((item) => item >= 1 && item <= totalPages)
    .sort((a, b) => a - b);
  $: slots = (() => {
    const out: Slot[] = [];
    let previous = 0;
    for (const item of visible) {
      if (previous && item - previous > 1) out.push({ gap: true, page: item });
      out.push({ gap: false, page: item });
      previous = item;
    }
    return out;
  })();
  $: linkParams = { ...params, perPage };
  $: prevHref = basePath + queryString({ ...linkParams, page: page - 1 });
  $: nextHref = basePath + queryString({ ...linkParams, page: page + 1 });
</script>

{#if totalPages > 1}
  <nav class="pagination" aria-label="Пагінація">
    <p class="pagination__summary">Сторінка {page} з {totalPages} · усього {total}</p>
    <ul class="pagination__list">
      {#if page > 1}
        <li><a class="pagination__link pagination__link--nav" href={prevHref} rel="prev">← Назад</a></li>
      {:else}
        <li><span class="pagination__link pagination__link--disabled">← Назад</span></li>
      {/if}
      {#each slots as slot}
        {#if slot.gap}
          <li><span class="pagination__ellipsis">…</span></li>
        {:else}
          <li>
            <a
              class={`pagination__link${slot.page === page ? " is-current" : ""}`}
              href={basePath + queryString({ ...linkParams, page: slot.page })}
              aria-current={slot.page === page ? "page" : undefined}
            >{slot.page}</a>
          </li>
        {/if}
      {/each}
      {#if page < totalPages}
        <li><a class="pagination__link pagination__link--nav" href={nextHref} rel="next">Далі →</a></li>
      {:else}
        <li><span class="pagination__link pagination__link--disabled">Далі →</span></li>
      {/if}
    </ul>
  </nav>
{/if}
