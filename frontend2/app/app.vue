<script setup lang="ts">
import type { SiteData } from "~/types";

const { data: site } = await useSite();

const settings = computed<Record<string, string>>(() => site.value?.settings ?? {});
const session = computed(() => site.value?.session ?? { admin: null, csrfToken: "", theme: "system" });
const admin = computed(() => session.value.admin);

const route = useRoute();
const pathname = computed(() => route.path);
const currentPath = computed(() => route.fullPath);

const publicNav = [
  { key: "home", href: "/", label: "Головна" },
  { key: "projects", href: "/projects", label: "Проєкти" },
  { key: "github", href: "/github", label: "GitHub" },
  { key: "about", href: "/about", label: "Про мене" },
];

const adminNav = [
  { key: "dashboard", href: "/admin", label: "Панель" },
  { key: "projects", href: "/admin/projects", label: "Проєкти" },
  { key: "settings", href: "/admin/settings", label: "Налаштування" },
  { key: "activity", href: "/admin/activity", label: "Журнал" },
];

const isAdminSection = computed(() => pathname.value.startsWith("/admin") && pathname.value !== "/admin/login");
const activePublic = computed(() => {
  const path = pathname.value;
  if (path === "/") return "home";
  if (path.startsWith("/projects")) return "projects";
  if (path.startsWith("/github")) return "github";
  if (path.startsWith("/about")) return "about";
  return "";
});
const activeAdmin = computed(() => {
  const path = pathname.value;
  if (path === "/admin") return "dashboard";
  if (path.startsWith("/admin/projects")) return "projects";
  if (path.startsWith("/admin/settings")) return "settings";
  if (path.startsWith("/admin/activity")) return "activity";
  return "";
});
const year = new Date().getFullYear();

const themeCookie = useCookie<string | null>("theme");
const THEMES = new Set(["system", "light", "dark"]);
const theme = computed(() => {
  const cookie = themeCookie.value ?? "";
  const saved = settings.value.theme ?? "system";
  return THEMES.has(cookie) ? cookie : THEMES.has(saved) ? saved : "system";
});
const accent = computed(() => (/^#[0-9a-fA-F]{6}$/.test(settings.value.accent ?? "") ? settings.value.accent : "#e8572a"));

useHead(() => ({
  htmlAttrs: {
    lang: "uk",
    "data-theme": theme.value === "system" ? undefined : theme.value,
    style: `--accent: ${accent.value}`,
  },
}));
</script>

<template>
  <a class="skip-link" href="#main">Перейти до вмісту</a>

  <header class="site-header">
    <div class="wrap site-header__inner">
      <a class="brand" href="/">
        <span class="brand__mark" aria-hidden="true">B</span>
        <span class="brand__text">
          <strong>{{ settings.site_title ?? "Bun Portfolio" }}</strong>
          <small>{{ settings.owner_role ?? "Розробник" }}</small>
        </span>
      </a>
      <nav class="site-nav" aria-label="Головна навігація">
        <ul>
          <li v-for="item in publicNav" :key="item.key">
            <a :href="item.href" :aria-current="activePublic === item.key ? 'page' : undefined">{{ item.label }}</a>
          </li>
        </ul>
      </nav>
      <div class="site-header__actions">
        <ThemeToggle :theme="session.theme" :next="currentPath" :csrf="session.csrfToken" />
        <a v-if="admin" class="button button--ghost button--small" href="/admin">Панель</a>
        <a v-else class="button button--ghost button--small" href="/admin/login">Вхід</a>
      </div>
    </div>
  </header>

  <div v-if="isAdminSection" class="admin-bar">
    <div class="wrap admin-bar__inner">
      <nav aria-label="Адміністрування">
        <ul class="admin-nav">
          <li v-for="item in adminNav" :key="item.key">
            <a :href="item.href" :aria-current="activeAdmin === item.key ? 'page' : undefined">{{ item.label }}</a>
          </li>
        </ul>
      </nav>
      <div class="admin-bar__actions">
        <a class="text-link text-link--muted" href="/">На сайт <Icon name="external" /></a>
        <form action="/api/auth/logout" method="post">
          <input type="hidden" name="_csrf" :value="session.csrfToken" />
          <button class="button button--ghost button--small" type="submit"><Icon name="logout" /> Вийти</button>
        </form>
      </div>
    </div>
  </div>

  <main id="main" :class="isAdminSection ? 'main main--admin' : 'main'">
    <div :class="isAdminSection ? 'wrap admin-wrap' : 'wrap'">
      <Flash />
      <NuxtPage />
    </div>
  </main>

  <footer class="site-footer">
    <div class="wrap site-footer__inner">
      <div class="site-footer__brand">
        <strong>{{ settings.site_title ?? "Bun Portfolio" }}</strong>
        <p>{{ settings.site_tagline ?? "" }}</p>
      </div>
      <div class="site-footer__links">
        <a href="/projects">Проєкти</a>
        <a href="/github">GitHub</a>
        <a href="/about">Про мене</a>
        <a href="/sitemap.xml">Карта сайту</a>
        <a v-if="settings.github_username" :href="`https://github.com/${settings.github_username}`" target="_blank" rel="noopener noreferrer">@{{ settings.github_username }}</a>
      </div>
      <p class="site-footer__note">© {{ year }} · Hono + Drizzle + Nuxt</p>
    </div>
  </footer>
</template>
