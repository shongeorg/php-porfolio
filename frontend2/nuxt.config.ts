const apiUrl = (process.env.API_URL ?? "http://localhost:3001").replace(/\/+$/, "");
const siteUrl = (process.env.PUBLIC_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export default defineNuxtConfig({
  compatibilityDate: "2026-12-01",
  devtools: { enabled: false },
  css: ["~/assets/css/style.css"],
  app: {
    head: {
      htmlAttrs: { lang: "uk" },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "color-scheme", content: "light dark" },
      ],
      link: [{ rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    },
  },
  runtimeConfig: {
    apiUrl,
    public: {
      siteUrl,
    },
  },
  nitro: {
    preset: "bun",
  },
  typescript: {
    strict: true,
  },
});
