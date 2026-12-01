<script lang="ts">
  import EmptyState from "$lib/components/EmptyState.svelte";
  import Icon from "$lib/components/Icon.svelte";
  import Pagination from "$lib/components/Pagination.svelte";
  import Seo from "$lib/components/Seo.svelte";
  import { compactNumber, formatDate, formatDateTime, safeHref } from "$lib/format";

  export let data;

  $: payload = data.payload;
  $: languages = payload?.languages ?? [];
  $: maxLanguage = languages[0]?.count ?? 1;
  $: settings = data.settings ?? {};
</script>

<Seo title="GitHub" description="Жива панель GitHub з кешуванням відповідей API." />

{#if !payload || !data.meta}
  <div class="page-head"><div><p class="eyebrow">GitHub</p><h1>Живий GitHub</h1></div></div>
  <EmptyState
    title="Дані недоступні"
    text={settings.github_username
      ? `Не вдалося отримати профіль @${settings.github_username}. Перевір нік у налаштуваннях або спробуй пізніше.`
      : "Вкажи GitHub-нік у налаштуваннях адмінки."}
  >
    <a class="button button--ghost" href="/admin/settings">Налаштування</a>
  </EmptyState>
{:else}
  <div class="page-head">
    <div>
      <p class="eyebrow">GitHub</p>
      <h1>Живий GitHub</h1>
      <p class="page-head__lead">
        Дані з GitHub API, закешовані на годину. Оновлено {formatDateTime(data.fetchedAt)}{data.stale ? " · кеш застарілий" : ""}.
      </p>
    </div>
    <div class="page-head__side">
      <a class="button button--ghost" href={`https://github.com/${payload.user.login}`} target="_blank" rel="noopener noreferrer"><Icon name="github" /> Профіль</a>
    </div>
  </div>

  <section class="github-profile">
    <img class="github-profile__avatar" src={safeHref(payload.user.avatar_url, "")} alt="" width="112" height="112" loading="lazy" />
    <div class="github-profile__main">
      <h2>{payload.user.name ?? payload.user.login} <span>@{payload.user.login}</span></h2>
      <p>{payload.user.bio ?? "Без опису профілю."}</p>
      <ul class="github-profile__meta">
        {#if payload.user.location}<li>{payload.user.location}</li>{/if}
        {#if payload.user.company}<li>{payload.user.company}</li>{/if}
        {#if payload.user.blog}<li><a href={safeHref(payload.user.blog)} target="_blank" rel="noopener noreferrer">{payload.user.blog}</a></li>{/if}
      </ul>
    </div>
    <dl class="github-profile__stats">
      <div><dt>Репозиторії</dt><dd>{compactNumber(payload.user.public_repos)}</dd></div>
      <div><dt>Підписники</dt><dd>{compactNumber(payload.user.followers)}</dd></div>
      <div><dt>Стежить</dt><dd>{compactNumber(payload.user.following)}</dd></div>
    </dl>
  </section>

  <div class="github-grid">
    <section class="panel" aria-labelledby="repos-title">
      <div class="panel__head"><h2 id="repos-title">Репозиторії</h2><span class="muted">{data.meta.total} без форків</span></div>
      {#if payload.repos.length}
        <ul class="repo-list">
          {#each payload.repos as repo (repo.id)}
            <li class="repo">
              <div class="repo__head">
                <a class="repo__name" href={safeHref(repo.html_url)} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                {#if repo.language}<span class="repo__lang">{repo.language}</span>{/if}
              </div>
              <p>{repo.description ?? "Без опису."}</p>
              <div class="repo__foot">
                <span><Icon name="star" /> {compactNumber(repo.stars)}</span>
                <span><Icon name="fork" /> {compactNumber(repo.forks)}</span>
                <span>Оновлено {formatDate(repo.updated_at)}</span>
              </div>
            </li>
          {/each}
        </ul>
        <Pagination
          page={data.meta.page}
          perPage={data.meta.perPage}
          total={data.meta.total}
          totalPages={data.meta.totalPages}
          basePath="/github"
          params={{}}
        />
      {:else}
        <EmptyState title="Репозиторіїв немає" text="У цього профілю поки що немає публічних репозиторіїв." />
      {/if}
    </section>
    <aside class="github-side">
      <section class="panel">
        <h2>Мови</h2>
        {#if languages.length}
          <ul class="lang-list">
            {#each languages as item}
              <li>
                <span>{item.language}</span>
                <span class="lang-list__bar"><span style={`width:${Math.round((item.count / maxLanguage) * 100)}%`}></span></span>
                <strong>{item.count}</strong>
              </li>
            {/each}
          </ul>
        {:else}
          <p class="muted">Недостатньо даних.</p>
        {/if}
      </section>
      <section class="panel">
        <h2>Помітні репозиторії</h2>
        {#if payload.top.length}
          <ol class="top-list">
            {#each payload.top as repo}
              <li><a href={safeHref(repo.html_url)} target="_blank" rel="noopener noreferrer">{repo.name}</a><span><Icon name="star" /> {compactNumber(repo.stars)}</span></li>
            {/each}
          </ol>
        {:else}
          <p class="muted">Немає даних.</p>
        {/if}
      </section>
      <section class="panel panel--accent">
        <h2>Як це працює</h2>
        <p>Сервер звертається до GitHub API, зберігає відповідь у <code>storage/cache</code> і віддає кеш, якщо API недоступний.</p>
      </section>
    </aside>
  </div>
{/if}
