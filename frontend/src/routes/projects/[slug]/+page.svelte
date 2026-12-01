<script lang="ts">
  import Icon from "$lib/components/Icon.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { formatDate, safeHref, splitParagraphs } from "$lib/format";

  export let data;

  $: project = data.project;
  $: paragraphs = splitParagraphs(project.description);
</script>

<Seo title={project.title} description={project.description} path={`/projects/${project.slug}`} ogType="article" />

<article class="project-detail">
  <nav class="breadcrumbs" aria-label="Навігаційний ланцюжок">
    <a href="/">Головна</a><span aria-hidden="true">/</span><a href="/projects">Проєкти</a><span aria-hidden="true">/</span><span aria-current="page">{project.title}</span>
  </nav>
  <header class="project-detail__head">
    <div>
      <p class="eyebrow">{project.featured ? "Вибірковий проєкт" : "Проєкт"}</p>
      <h1>{project.title}</h1>
      <p class="project-detail__meta">Оновлено {formatDate(project.updated_at)}</p>
    </div>
    <div class="project-detail__actions">
      {#if project.url}
        <a class="button" href={safeHref(project.url)} target="_blank" rel="noopener noreferrer">Демо <Icon name="external" /></a>
      {/if}
      {#if project.repo_url}
        <a class="button button--ghost" href={safeHref(project.repo_url)} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Код</a>
      {/if}
    </div>
  </header>
  {#if project.image}
    <div class="project-detail__media">
      <img src={safeHref(project.image, "")} alt={project.title} width="1200" height="675" />
    </div>
  {/if}
  <div class="project-detail__grid">
    <div class="prose">
      {#if paragraphs.length}
        {#each paragraphs as paragraph}<p>{paragraph}</p>{/each}
      {:else}
        <p>Опис ще не додано.</p>
      {/if}
    </div>
    <aside class="project-aside">
      {#if project.tags.length}
        <div>
          <h2>Технології</h2>
          <ul class="tag-list">{#each project.tags as tag}<li>{tag}</li>{/each}</ul>
        </div>
      {/if}
      <dl class="meta-list">
        <div><dt>Створено</dt><dd>{formatDate(project.created_at)}</dd></div>
        <div><dt>Оновлено</dt><dd>{formatDate(project.updated_at)}</dd></div>
        <div><dt>Статус</dt><dd>{project.is_active ? "Активний" : "Чернетка"}</dd></div>
      </dl>
      <a class="text-link" href="/projects">← Усі проєкти</a>
    </aside>
  </div>
</article>

{#if data.related.length}
  <section class="section" aria-labelledby="related-title">
    <div class="section__head"><div><p class="eyebrow">Далі</p><h2 id="related-title">Схожі проєкти</h2></div></div>
    <div class="project-grid">
      {#each data.related as item (item.id)}<ProjectCard project={item} />{/each}
    </div>
  </section>
{/if}
