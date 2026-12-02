import type { SiteData } from "~/types";

type SeoOptions = {
  title?: string;
  description?: string;
  path?: string;
  ogType?: string;
  noindex?: boolean;
};

export function useSeo(options: SeoOptions = {}): void {
  const route = useRoute();
  const config = useRuntimeConfig();
  const site = useNuxtData<SiteData>("site");

  useHead(() => {
    const settings = site.data.value?.settings ?? {};
    const siteTitle = settings.site_title || "Bun Portfolio";
    const title = options.title ?? "";
    const fullTitle = !title || title === siteTitle ? siteTitle : `${title} — ${siteTitle}`;
    const description = stripTags(options.description || settings.site_description || "", 200);
    const origin = String(config.public.siteUrl ?? "").replace(/\/+$/, "");
    const canonical = new URL(options.path ?? route.path, origin).toString();
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebSite",
          name: siteTitle,
          url: origin,
          description: settings.site_description ?? "",
        },
        {
          "@type": "Person",
          name: settings.owner_name ?? "",
          jobTitle: settings.owner_role ?? "",
          url: origin,
          sameAs: settings.github_username ? [`https://github.com/${settings.github_username}`] : [],
        },
      ],
    }).replace(/</g, "\\u003c");

    return {
      title: fullTitle,
      link: [{ rel: "canonical", href: canonical }],
      meta: [
        { name: "description", content: description },
        { property: "og:type", content: options.ogType ?? "website" },
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: description },
        { property: "og:url", content: canonical },
        { property: "og:site_name", content: siteTitle },
        { property: "og:locale", content: "uk_UA" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: fullTitle },
        { name: "twitter:description", content: description },
        ...(options.noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
      ],
      script: [{ type: "application/ld+json", innerHTML: jsonLd }],
    };
  });
}
