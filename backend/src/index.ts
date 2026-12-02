import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { serveStatic } from "hono/bun";
import { cors } from "hono/cors";
import { timing } from "hono/timing";
import { CORS_ORIGINS, MAX_UPLOAD_BYTES, PORT, PUBLIC_URL, STORAGE_DIR } from "./config";
import { initDb } from "./db/seed";
import { requestLogger } from "./logger";
import { openapiSpec } from "./openapi";
import { registerAdminRoutes } from "./routes/admin";
import { registerPublicRoutes } from "./routes/public";
import { registerSessionRoutes } from "./routes/session";

await initDb();

const app = new Hono();

app.use(
  "*",
  cors({
    origin: (origin) => (CORS_ORIGINS.includes(origin) ? origin : CORS_ORIGINS[0]),
    credentials: true,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);
app.use("*", timing());
app.use("*", requestLogger());
app.use(
  "*",
  bodyLimit({
    maxSize: MAX_UPLOAD_BYTES + 1024 * 1024,
    onError: (c) => c.json({ error: "payload_too_large", message: "Файл завеликий." }, 413),
  }),
);
app.use("/uploads/*", serveStatic({ root: STORAGE_DIR }));

registerPublicRoutes(app);
registerSessionRoutes(app);
registerAdminRoutes(app);

app.get("/api/openapi", (c) => c.json(openapiSpec));

app.notFound((c) => c.json({ error: "not_found", message: "Маршрут не знайдено." }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ error: "internal_error", message: "Внутрішня помилка сервера." }, 500);
});

console.log(`Hono API:    ${PUBLIC_URL.replace(/\/+$/, "")} → http://localhost:${PORT}`);
console.log(`API:         http://localhost:${PORT}/api/health`);
console.log(`OpenAPI:     http://localhost:${PORT}/api/openapi`);

export default {
  port: PORT,
  fetch: app.fetch,
};
