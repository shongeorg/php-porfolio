<script lang="ts">
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Icon from "$lib/components/Icon.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { queryString } from "$lib/format";

  export let data;

  $: params = { ...(data.search ? { search: data.search } : {}), ...(data.tag ? { tag: data.tag } : {}) };
</script>

<Seo title="Проєкти" description="Список проєктів із пошуком, фільтрами та пагінацією." />

<div class="page-head">
  <div>
    <p class="eyebrow">Портфоліо</p>
    <h1>Проєкти</h1>
    <p class="page-head__lead">Усього {data.meta.total} проєктів. Пошук, фільтри за технологіями та пагінація — усе на сервері.</p>
  </div>
  <div class="page-head__side">
    <a class="button button--ghost" href="/api/projects?page=1&perPage=9">JSON API <Icon name="external" /></a>
  </div>
</div>

<div class="toolbar">
  <form class="search" action="/projects" method="get" role="search">
    <label class="visually-hidden" for="project-search">Пошук проєктів</label>
    <span class="search__icon"><Icon name="search" /></span>
    <input id="project-search" type="search" name="search" value={data.search} placeholder="Пошук за назвою або описом" />
    {#if data.tag}<input type="hidden" name="tag" value={data.tag} />{/if}
    <button class="button button--small" type="submit">Знайти</button>
  </form>
  {#if data.search || data.tag}
    <a class="text-link text-link--muted" href="/projects">Скинути фільтри</a>
  {/if}
</div>

{#if data.tags.length}
  <div class="chip-row" aria-label="Фільтр за технологіями">
    {#each data.tags as tag}
      <a class={`chip${data.tag === tag ? " chip--active" : ""}`} href={`/projects${queryString({ tag, search: data.search })}`}>{tag}</a>
    {/each}
  </div>
{/if}

{#if data.projects.length}
  <div class="project-grid">
    {#each data.projects as project (project.id)}<ProjectCard {project} />{/each}
  </div>
  <Pagination
    page={data.meta.page}
    perPage={data.meta.perPage}
    total={data.meta.total}
    totalPages={data.meta.totalPages}
    basePath="/projects"
    {params}
  />
{:else}
  <EmptyState title="Нічого не знайдено" text="Спробуй інший запит або скинь фільтри.">
    <a class="button button--ghost" href="/projects">Усі проєкти</a>
  </EmptyState>
{/if}
