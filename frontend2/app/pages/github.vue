<script setup lang="ts">
import type { GithubPayload, PageMeta } from "~/types";
import { compactNumber, formatDate, formatDateTime, safeHref } from "~/utils/format";

type GithubResponse = {
  data: GithubPayload;
  meta: PageMeta & { fetchedAt: string; stale: boolean };
};

const route = useRoute();
const page = computed(() => (typeof route.query.page === "string" ? route.query.page : "1"));

const { data } = await useAsyncData(
  "github",
  async () => {
    try {
      const result = await apiFetch<GithubResponse>(`/api/github?page=${page.value}&perPage=6`);
      return { payload: result.data, meta: result.meta, stale: result.meta.stale, fetchedAt: result.meta.fetchedAt };
    } catch {
      return { payload: null, meta: null, stale: false, fetchedAt: "" };
    }
  },
  { watch: [page] },
);

const site = useNuxtData<{ settings: Record<string, string> }>("site");
const settings = computed(() => site.data.value?.settings ?? {});
const payload = computed(() => data.value?.payload ?? null);
const meta = computed(() => data.value?.meta ?? null);
const languages = computed(() => payload.value?.languages ?? []);
const maxLanguage = computed(() => languages.value[0]?.count ?? 1);

useSeo({ title: "GitHub", description: "Жива панель GitHub з кешуванням відповідей API." });
</script>

<template>
  <template v-if="!payload || !meta">
    <div class="page-head"><div><p class="eyebrow">GitHub</p><h1>Живий GitHub</h1></div></div>
    <EmptyState
      title="Дані недоступні"
      :text="settings.github_username
        ? `Не вдалося отримати профіль @${settings.github_username}. Перевір нік у налаштуваннях або спробуй пізніше.`
        : 'Вкажи GitHub-нік у налаштуваннях адмінки.'"
    >
      <a class="button button--ghost" href="/admin/settings">Налаштування</a>
    </EmptyState>
  </template>
  <template v-else>
    <div class="page-head">
      <div>
        <p class="eyebrow">GitHub</p>
        <h1>Живий GitHub</h1>
        <p class="page-head__lead">
          Дані з GitHub API, закешовані на годину. Оновлено {{ formatDateTime(data!.fetchedAt) }}{{ data!.stale ? " · кеш застарілий" : "" }}.
        </p>
      </div>
      <div class="page-head__side">
        <a class="button button--ghost" :href="`https://github.com/${payload.user.login}`" target="_blank" rel="noopener noreferrer"><Icon name="github" /> Профіль</a>
      </div>
    </div>

    <section class="github-profile">
      <img class="github-profile__avatar" :src="safeHref(payload.user.avatar_url, '')" alt="" width="112" height="112" loading="lazy" />
      <div class="github-profile__main">
        <h2>{{ payload.user.name ?? payload.user.login }} <span>@{{ payload.user.login }}</span></h2>
        <p>{{ payload.user.bio ?? "Без опису профілю." }}</p>
        <ul class="github-profile__meta">
          <li v-if="payload.user.location">{{ payload.user.location }}</li>
          <li v-if="payload.user.company">{{ payload.user.company }}</li>
          <li v-if="payload.user.blog"><a :href="safeHref(payload.user.blog)" target="_blank" rel="noopener noreferrer">{{ payload.user.blog }}</a></li>
        </ul>
      </div>
      <dl class="github-profile__stats">
        <div><dt>Репозиторії</dt><dd>{{ compactNumber(payload.user.public_repos) }}</dd></div>
        <div><dt>Підписники</dt><dd>{{ compactNumber(payload.user.followers) }}</dd></div>
        <div><dt>Стежить</dt><dd>{{ compactNumber(payload.user.following) }}</dd></div>
      </dl>
    </section>

    <div class="github-grid">
      <section class="panel" aria-labelledby="repos-title">
        <div class="panel__head"><h2 id="repos-title">Репозиторії</h2><span class="muted">{{ meta.total }} без форків</span></div>
        <template v-if="payload.repos.length">
          <ul class="repo-list">
            <li v-for="repo in payload.repos" :key="repo.id" class="repo">
              <div class="repo__head">
                <a class="repo__name" :href="safeHref(repo.html_url)" target="_blank" rel="noopener noreferrer">{{ repo.name }}</a>
                <span v-if="repo.language" class="repo__lang">{{ repo.language }}</span>
              </div>
              <p>{{ repo.description ?? "Без опису." }}</p>
              <div class="repo__foot">
                <span><Icon name="star" /> {{ compactNumber(repo.stars) }}</span>
                <span><Icon name="fork" /> {{ compactNumber(repo.forks) }}</span>
                <span>Оновлено {{ formatDate(repo.updated_at) }}</span>
              </div>
            </li>
          </ul>
          <Pagination
            :page="meta.page"
            :per-page="meta.perPage"
            :total="meta.total"
            :total-pages="meta.totalPages"
            base-path="/github"
          />
        </template>
        <EmptyState v-else title="Репозиторіїв немає" text="У цього профілю поки що немає публічних репозиторіїв." />
      </section>
      <aside class="github-side">
        <section class="panel">
          <h2>Мови</h2>
          <ul v-if="languages.length" class="lang-list">
            <li v-for="item in languages" :key="item.language">
              <span>{{ item.language }}</span>
              <span class="lang-list__bar"><span :style="`width:${Math.round((item.count / maxLanguage) * 100)}%`" /></span>
              <strong>{{ item.count }}</strong>
            </li>
          </ul>
          <p v-else class="muted">Недостатньо даних.</p>
        </section>
        <section class="panel">
          <h2>Помітні репозиторії</h2>
          <ol v-if="payload.top.length" class="top-list">
            <li v-for="repo in payload.top" :key="repo.name">
              <a :href="safeHref(repo.html_url)" target="_blank" rel="noopener noreferrer">{{ repo.name }}</a>
              <span><Icon name="star" /> {{ compactNumber(repo.stars) }}</span>
            </li>
          </ol>
          <p v-else class="muted">Немає даних.</p>
        </section>
        <section class="panel panel--accent">
          <h2>Як це працює</h2>
          <p>Сервер звертається до GitHub API, зберігає відповідь у <code>storage/cache</code> і віддає кеш, якщо API недоступний.</p>
        </section>
      </aside>
    </div>
  </template>
</template>
