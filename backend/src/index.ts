import { Elysia } from "elysia";
import { cors } from "@elysiajs/cors";
import { openapi } from "@elysiajs/openapi";
import { serverTiming } from "@elysiajs/server-timing";
import { staticPlugin } from "@elysiajs/static";
import { CORS_ORIGINS, PORT, PUBLIC_URL, UPLOADS_DIR } from "./config";
import { initDb } from "./db/seed";
import { requestLogger } from "./logger";
import { adminRoutes } from "./routes/admin";
import { publicRoutes } from "./routes/public";
import { sessionRoutes } from "./routes/session";

await initDb();

const app = new Elysia()
  .use(
    cors({
      origin: CORS_ORIGINS,
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  )
  .use(serverTiming())
  .use(
    openapi({
      path: "/api/openapi",
      documentation: {
        info: {
          title: "Portfolio API",
          version: "3.0.0",
          description: "Elysia + Drizzle ORM + Zod API для портфоліо на SvelteKit.",
        },
      },
    }),
  )
  .use(
    await staticPlugin({
      assets: UPLOADS_DIR,
      prefix: "/uploads",
      alwaysStatic: false,
      indexHTML: false,
      maxAge: 60 * 60 * 24,
      silent: true,
    }),
  )
  .use(requestLogger)
  .use(publicRoutes)
  .use(sessionRoutes)
  .use(adminRoutes)
  .onError(({ code, error, set }) => {
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { error: "not_found", message: "Маршрут не знайдено." };
    }
    if (code === "VALIDATION" || code === "PARSE") {
      set.status = 400;
      return { error: "bad_request", message: "Некоректний запит." };
    }
    console.error(error);
    set.status = 500;
    return { error: "internal_error", message: "Внутрішня помилка сервера." };
  })
  .listen(PORT);

console.log(`Elysia API:  ${PUBLIC_URL.replace(/\/+$/, "")} → http://localhost:${app.server?.port ?? PORT}`);
console.log(`API:         http://localhost:${app.server?.port ?? PORT}/api/health`);
console.log(`OpenAPI:     http://localhost:${app.server?.port ?? PORT}/api/openapi`);
