<script lang="ts">
  import Icon from "$lib/components/Icon.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import StatCard from "$lib/components/StatCard.svelte";
  import { formatDateTime } from "$lib/format";

  export let data;
</script>

<Seo title="Панель" noindex />

<div class="page-head">
  <div>
    <p class="eyebrow">Адмінка</p>
    <h1>Панель</h1>
    <p class="page-head__lead">Короткий огляд портфоліо, останні проєкти та журнал дій.</p>
  </div>
  <div class="page-head__side">
    <a class="button" href="/admin/projects/new"><Icon name="plus" /> Новий проєкт</a>
  </div>
</div>

<div class="stat-grid">
  <StatCard label="Усього проєктів" value={data.stats.total} hint="у базі" />
  <StatCard label="Активних" value={data.stats.active} hint="видно на сайті" />
  <StatCard label="Вибіркових" value={data.stats.featured} hint="на головній" />
  <StatCard label="Записів журналу" value={data.stats.activity} hint="історія дій" />
</div>

<div class="dashboard-grid">
  <section class="panel" aria-labelledby="latest-title">
    <div class="panel__head">
      <h2 id="latest-title">Останні проєкти</h2>
      <a class="text-link" href="/admin/projects">Усі <Icon name="arrow" /></a>
    </div>
    {#if data.latest.length}
      <div class="table-wrap">
        <table class="table">
          <thead>
            <tr><th>Проєкт</th><th>Статус</th><th>Оновлено</th><th></th></tr>
          </thead>
          <tbody>
            {#each data.latest as project (project.id)}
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
                  {#if project.is_active}
                    <span class="status status--ok">Активний</span>
                  {:else}
                    <span class="status status--muted">Чернетка</span>
                  {/if}
                </td>
                <td><time datetime={project.updated_at}>{formatDateTime(project.updated_at)}</time></td>
                <td>
                  <div class="table__actions">
                    <a class="icon-button" href={`/admin/projects/${project.id}/edit`} title="Редагувати"><Icon name="edit" /></a>
                  </div>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {:else}
      <p class="muted">Проєктів ще немає. <a href="/admin/projects/new">Створити перший</a>.</p>
    {/if}
  </section>

  <aside class="panel">
    <div class="panel__head">
      <h2>Останні дії</h2>
      <a class="text-link" href="/admin/activity">Журнал <Icon name="arrow" /></a>
    </div>
    {#if data.activity.length}
      <ol class="timeline">
        {#each data.activity as entry (entry.id)}
          <li class="timeline__item">
            <span class="timeline__dot" aria-hidden="true"></span>
            <div>
              <strong>{entry.action}</strong>
              <span class="muted">{entry.actor}{entry.details ? ` · ${entry.details}` : ""}</span>
              <time datetime={entry.created_at}>{formatDateTime(entry.created_at)}</time>
            </div>
          </li>
        {/each}
      </ol>
    {:else}
      <p class="muted">Журнал порожній.</p>
    {/if}
  </aside>
</div>
