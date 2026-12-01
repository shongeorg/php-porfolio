<script lang="ts">
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { formatDateTime } from "$lib/format";

  export let data;
</script>

<Seo title="Журнал дій" noindex />

<div class="page-head">
  <div>
    <p class="eyebrow">Адмінка</p>
    <h1>Журнал дій</h1>
    <p class="page-head__lead">Усього {data.meta.total} записів. Найновіші — зверху.</p>
  </div>
</div>

{#if data.items.length}
  <div class="table-wrap">
    <table class="table">
      <thead>
        <tr><th>Час</th><th>Хто</th><th>Дія</th><th>Сутність</th><th>Деталі</th></tr>
      </thead>
      <tbody>
        {#each data.items as entry (entry.id)}
          <tr>
            <td><time datetime={entry.created_at}>{formatDateTime(entry.created_at)}</time></td>
            <td>{entry.actor}</td>
            <td>{entry.action}</td>
            <td>
              {#if entry.entity}
                <span class="mini-tag">{entry.entity}{entry.entity_id ? ` #${entry.entity_id}` : ""}</span>
              {:else}
                <span class="muted">—</span>
              {/if}
            </td>
            <td>{entry.details || "—"}</td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
  <Pagination
    page={data.meta.page}
    perPage={data.meta.perPage}
    total={data.meta.total}
    totalPages={data.meta.totalPages}
    basePath="/admin/activity"
    params={{}}
  />
{:else}
  <EmptyState title="Журнал порожній" text="Дії в адмінці з'являться тут автоматично." />
{/if}
