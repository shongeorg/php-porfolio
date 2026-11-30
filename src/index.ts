import { initDb } from "./db";
import { PORT, PUBLIC_URL } from "./config";
import { routes } from "./routes";

await initDb();

const server = Bun.serve({
  port: PORT,
  idleTimeout: 30,
  routes,
  error(error) {
    console.error(error);
    return new Response(
      `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>500</title><link rel="stylesheet" href="/style.css"></head><body><main class="not-found"><p class="eyebrow">500</p><h1>Внутрішня помилка</h1><p>Щось зламалося на сервері. Перевір логи Bun.</p><a class="button" href="/">На головну</a></main></body></html>`,
      { status: 500, headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});

console.log(`Bun Portfolio: ${PUBLIC_URL}`);
console.log(`Локально:      http://localhost:${server.port}`);
console.log(`Адмінка:       http://localhost:${server.port}/admin/login`);
