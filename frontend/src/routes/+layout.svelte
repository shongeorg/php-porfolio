<script lang="ts">
  import { page } from "$app/stores";
  import Flash from "$lib/components/Flash.svelte";
  import Icon from "$lib/components/Icon.svelte";
  import ThemeToggle from "$lib/components/ThemeToggle.svelte";

  export let data;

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

  $: pathname = $page.url.pathname;
  $: currentPath = pathname + $page.url.search;
  $: settings = data.settings ?? {};
  $: session = data.session ?? { admin: null, csrfToken: "", theme: "system" };
  $: admin = session.admin;
  $: isAdminSection = pathname.startsWith("/admin") && pathname !== "/admin/login";
  $: activePublic = pathname === "/" ? "home" : pathname.startsWith("/projects") ? "projects" : pathname.startsWith("/github") ? "github" : pathname.startsWith("/about") ? "about" : "";
  $: activeAdmin = pathname === "/admin" ? "dashboard" : pathname.startsWith("/admin/projects") ? "projects" : pathname.startsWith("/admin/settings") ? "settings" : pathname.startsWith("/admin/activity") ? "activity" : "";
  $: year = new Date().getFullYear();
</script>

<a class="skip-link" href="#main">Перейти до вмісту</a>

<header class="site-header">
  <div class="wrap site-header__inner">
    <a class="brand" href="/">
      <span class="brand__mark" aria-hidden="true">B</span>
      <span class="brand__text">
        <strong>{settings.site_title ?? "Bun Portfolio"}</strong>
        <small>{settings.owner_role ?? "Розробник"}</small>
      </span>
    </a>
    <nav class="site-nav" aria-label="Головна навігація">
      <ul>
        {#each publicNav as item}
          <li><a href={item.href} aria-current={activePublic === item.key ? "page" : undefined}>{item.label}</a></li>
        {/each}
      </ul>
    </nav>
    <div class="site-header__actions">
      <ThemeToggle theme={session.theme} next={currentPath} csrf={session.csrfToken} />
      {#if admin}
        <a class="button button--ghost button--small" href="/admin">Панель</a>
      {:else}
        <a class="button button--ghost button--small" href="/admin/login">Вхід</a>
      {/if}
    </div>
  </div>
</header>

{#if isAdminSection}
  <div class="admin-bar">
    <div class="wrap admin-bar__inner">
      <nav aria-label="Адміністрування">
        <ul class="admin-nav">
          {#each adminNav as item}
            <li><a href={item.href} aria-current={activeAdmin === item.key ? "page" : undefined}>{item.label}</a></li>
          {/each}
        </ul>
      </nav>
      <div class="admin-bar__actions">
        <a class="text-link text-link--muted" href="/">На сайт <Icon name="external" /></a>
        <form action="/admin/logout" method="post">
          <input type="hidden" name="_csrf" value={session.csrfToken} />
          <button class="button button--ghost button--small" type="submit"><Icon name="logout" /> Вийти</button>
        </form>
      </div>
    </div>
  </div>
{/if}

<main id="main" class={isAdminSection ? "main main--admin" : "main"}>
  <div class={isAdminSection ? "wrap admin-wrap" : "wrap"}>
    <Flash />
    <slot />
  </div>
</main>

<footer class="site-footer">
  <div class="wrap site-footer__inner">
    <div class="site-footer__brand">
      <strong>{settings.site_title ?? "Bun Portfolio"}</strong>
      <p>{settings.site_tagline ?? ""}</p>
    </div>
    <div class="site-footer__links">
      <a href="/projects">Проєкти</a>
      <a href="/github">GitHub</a>
      <a href="/about">Про мене</a>
      <a href="/sitemap.xml">Карта сайту</a>
      {#if settings.github_username}
        <a href={`https://github.com/${settings.github_username}`} target="_blank" rel="noopener noreferrer">@{settings.github_username}</a>
      {/if}
    </div>
    <p class="site-footer__note">© {year} · Elysia + Drizzle + SvelteKit</p>
  </div>
</footer>
