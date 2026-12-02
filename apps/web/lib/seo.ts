import type { Metadata } from "next";
import { stripTags } from "@portfolio/utils";
import { SITE_URL } from "./env";
import { getSite } from "./site";

export type SeoOptions = {
  title?: string;
  description?: string;
  path?: string;
  ogType?: string;
  noindex?: boolean;
};

export async function pageMetadata(options: SeoOptions = {}): Promise<Metadata> {
  const { settings } = await getSite();
  const siteTitle = settings.site_title || "Bun Portfolio";
  const title = options.title ?? "";
  const fullTitle = !title || title === siteTitle ? siteTitle : `${title} — ${siteTitle}`;
  const description = stripTags(options.description || settings.site_description || "", 200);
  const canonical = new URL(options.path ?? "/", SITE_URL).toString();

  return {
    metadataBase: new URL(SITE_URL),
    title: fullTitle,
    description,
    alternates: { canonical },
    icons: { icon: "/favicon.svg" },
    openGraph: {
      type: options.ogType === "article" ? "article" : "website",
      title: fullTitle,
      description,
      url: canonical,
      siteName: siteTitle,
      locale: "uk_UA",
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
    ...(options.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export function siteJsonLd(settings: Record<string, string>): string {
  const siteTitle = settings.site_title || "Bun Portfolio";
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: siteTitle,
        url: SITE_URL,
        description: settings.site_description ?? "",
      },
      {
        "@type": "Person",
        name: settings.owner_name ?? "",
        jobTitle: settings.owner_role ?? "",
        url: SITE_URL,
        sameAs: settings.github_username ? [`https://github.com/${settings.github_username}`] : [],
      },
    ],
  };
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
