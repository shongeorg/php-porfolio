import { existsSync, mkdirSync } from "node:fs";
import { isAbsolute, join, resolve } from "node:path";

export const ROOT_DIR = resolve(__dirname, "../../..");

const envFile = join(ROOT_DIR, ".env");
if (existsSync(envFile)) {
  try {
    process.loadEnvFile(envFile);
  } catch {
    // ignore malformed env file
  }
}

export const STORAGE_DIR = join(ROOT_DIR, "storage");
export const UPLOADS_DIR = join(STORAGE_DIR, "uploads");
export const CACHE_DIR = join(STORAGE_DIR, "cache");

for (const dir of [STORAGE_DIR, UPLOADS_DIR, CACHE_DIR]) {
  mkdirSync(dir, { recursive: true });
}

const dbPath = process.env.DB_PATH ?? "storage/portfolio.sqlite";

export const PORT = Number(process.env.API_PORT ?? 3001);
export const PUBLIC_URL = process.env.PUBLIC_URL ?? "http://localhost:3000";
export const DB_PATH = isAbsolute(dbPath) ? dbPath : join(ROOT_DIR, dbPath);
export const JWT_SECRET = process.env.JWT_SECRET ?? "dev-bun-portfolio-secret";
export const JWT_TTL_SECONDS = Number(process.env.JWT_TTL_SECONDS ?? 604800);
export const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? "admin";
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "admin";
export const DEFAULT_GITHUB_USERNAME = process.env.GITHUB_USERNAME ?? "octocat";

export const CORS_ORIGINS = (process.env.CORS_ORIGINS ?? `${PUBLIC_URL},http://localhost:3000,http://localhost:5173`)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const SESSION_COOKIE = "session";
export const THEME_COOKIE = "theme";
export const SESSION_TTL = JWT_TTL_SECONDS;
export const GITHUB_CACHE_TTL = 1000 * 60 * 60;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
