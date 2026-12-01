<script lang="ts">
  import type { Project } from "$lib/types";
  import { formatDate } from "$lib/format";
  import Icon from "./Icon.svelte";

  export let project: Project;
</script>

<article class="project-card">
  <a class="project-card__media" href={`/projects/${project.slug}`} tabindex="-1" aria-hidden="true">
    {#if project.image}
      <img src={project.image} alt="" loading="lazy" width="640" height="360" />
    {:else}
      <span class="project-card__initial" aria-hidden="true">{project.title.slice(0, 1).toUpperCase()}</span>
    {/if}
  </a>
  <div class="project-card__body">
    <div class="project-card__meta">
      {#if project.featured}<span class="badge badge--accent"><Icon name="star" /> Вибірковий</span>{/if}
      <time datetime={project.created_at}>{formatDate(project.created_at)}</time>
    </div>
    <h3 class="project-card__title"><a href={`/projects/${project.slug}`}>{project.title}</a></h3>
    <p class="project-card__text">{project.description}</p>
    {#if project.tags.length}
      <ul class="tag-list" aria-label="Технології">
        {#each project.tags as tag}<li>{tag}</li>{/each}
      </ul>
    {/if}
    <div class="project-card__links">
      <a class="text-link" href={`/projects/${project.slug}`}>Детальніше <Icon name="arrow" /></a>
      {#if project.repo_url}
        <a class="text-link text-link--muted" href={project.repo_url} target="_blank" rel="noopener noreferrer">
          Код <Icon name="external" />
        </a>
      {/if}
    </div>
  </div>
</article>
