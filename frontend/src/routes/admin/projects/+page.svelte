<script lang="ts">
  import DeleteDialog from "$lib/components/DeleteDialog.svelte";
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Icon from "$lib/components/Icon.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { formatDateTime } from "$lib/format";

  export let data;

  $: csrf = data.session.csrfToken;
  $: params = (data.search ? { search: data.search } : {}) as Record<string, string | number>;
</script>

<Seo title="Проєкти в адмінці" noindex />

<div class="page-head">
  <div>
    <p class="eyebrow">Адмінка</p>
    <h1>Проєкти</h1>
    <p class="page-head__lead">Усього {data.meta.total}. Пошук і пагінація працюють на сервері.</p>
  </div>
  <div class="page-head__side">
    <a class="button" href="/admin/projects/new"><Icon name="plus" /> Новий проєкт</a>
  </div>
</div>

<div class="toolbar">
  <form class="search" action="/admin/projects" method="get" role="search">
    <label class="visually-hidden" for="admin-search">Пошук проєктів</label>
    <span class="search__icon"><Icon name="search" /></span>
    <input id="admin-search" type="search" name="search" value={data.search} placeholder="Пошук за назвою або описом" />
    <button class="button button--small" type="submit">Знайти</button>
  </form>
  {#if data.search}
    <a class="text-link text-link--muted" href="/admin/projects">Скинути</a>
  {/if}
</div>

{#if data.projects.length}
  <div class="table-wrap">
    <table class="table">
      <thead>
        <tr>
          <th>Проєкт</th>
          <th>Теги</th>
          <th>Статус</th>
          <th>Порядок</th>
          <th>Оновлено</th>
          <th><span class="visually-hidden">Дії</span></th>
        </tr>
      </thead>
      <tbody>
        {#each data.projects as project (project.id)}
          <tr>
            <td>
              <div class="table-project">
                <span class="table-project__thumb">
                  {#if project.image}
                    <img src={project.image} alt="" width="44" height="44" loading="lazy" />
                  {:else}
                    {project.title.slice(0, 1).toUpperCase()}
                  {/if}
                </span>
                <span>
                  <a href={`/admin/projects/${project.id}/edit`}>{project.title}</a>
                  <small>/{project.slug}</small>
                </span>
              </div>
            </td>
            <td>
              {#if project.tags.length}
                {#each project.tags.slice(0, 4) as tag}<span class="mini-tag">{tag}</span>{/each}
                {#if project.tags.length > 4}<span class="mini-tag">+{project.tags.length - 4}</span>{/if}
              {:else}
                <span class="muted">—</span>
              {/if}
            </td>
            <td>
              {#if project.is_active}
                <span class="status status--ok">Активний</span>
              {:else}
                <span class="status status--muted">Чернетка</span>
              {/if}
              {#if project.featured}<span class="status status--info">Вибірковий</span>{/if}
            </td>
            <td>{project.sort_order}</td>
            <td><time datetime={project.updated_at}>{formatDateTime(project.updated_at)}</time></td>
            <td>
              <div class="table__actions">
                <a class="icon-button" href={`/projects/${project.slug}`} target="_blank" rel="noopener noreferrer" title="Переглянути"><Icon name="external" /></a>
                <a class="icon-button" href={`/admin/projects/${project.id}/edit`} title="Редагувати"><Icon name="edit" /></a>
                <DeleteDialog id={project.id} title={project.title} {csrf} />
              </div>
            </td>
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
    basePath="/admin/projects"
    {params}
  />
{:else}
  <EmptyState title="Проєктів не знайдено" text={data.search ? "Спробуй інший запит." : "Створи перший проєкт, щоб він з'явився на сайті."}>
    {#if data.search}
      <a class="button button--ghost" href="/admin/projects">Усі проєкти</a>
    {:else}
      <a class="button" href="/admin/projects/new">Новий проєкт</a>
    {/if}
  </EmptyState>
{/if}
