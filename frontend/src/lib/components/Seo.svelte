<script lang="ts">
  import { page } from "$app/stores";
  import { stripTags } from "$lib/format";

  export let title = "";
  export let description = "";
  export let path = "";
  export let ogType = "website";
  export let noindex = false;

  $: settings = $page.data.settings ?? {};
  $: siteTitle = settings.site_title ?? "Bun Portfolio";
  $: fullTitle = !title || title === siteTitle ? siteTitle : `${title} — ${siteTitle}`;
  $: metaDescription = stripTags(description || settings.site_description || "", 200);
  $: canonical = new URL(path || $page.url.pathname, $page.url.origin).toString();
  $: jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteTitle,
        url: $page.url.origin,
        description: settings.site_description ?? "",
      },
      {
        "@type": "Person",
        name: settings.owner_name ?? "",
        jobTitle: settings.owner_role ?? "",
        url: $page.url.origin,
        sameAs: settings.github_username ? [`https://github.com/${settings.github_username}`] : [],
      },
    ],
  });
  $: ldHtml = `<script type="application/ld+json">${jsonLd.replace(/</g, "\\u003c")}<\/script>`;
</script>

<svelte:head>
  <title>{fullTitle}</title>
  <meta name="description" content={metaDescription} />
  <link rel="canonical" href={canonical} />
  {#if noindex}<meta name="robots" content="noindex, nofollow" />{/if}
  <meta property="og:type" content={ogType} />
  <meta property="og:title" content={fullTitle} />
  <meta property="og:description" content={metaDescription} />
  <meta property="og:url" content={canonical} />
  <meta property="og:site_name" content={siteTitle} />
  <meta property="og:locale" content="uk_UA" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={fullTitle} />
  <meta name="twitter:description" content={metaDescription} />
  {@html ldHtml}
</svelte:head>
