export default defineEventHandler((event) => {
  const origin = getRequestURL(event).origin;
  setHeader(event, "content-type", "text/plain; charset=utf-8");
  return `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${origin}/sitemap.xml\n`;
});
