import { isAbsolutePath, joinPath } from "./paths";

export const ROOT_DIR = decodeURIComponent(new URL("../../", import.meta.url).pathname).replace(/\/+$/, "");
export const STORAGE_DIR = joinPath(ROOT_DIR, "storage");
export const UPLOADS_DIR = joinPath(STORAGE_DIR, "uploads");
export const CACHE_DIR = joinPath(STORAGE_DIR, "cache");

const dbPath = Bun.env.DB_PATH ?? "storage/portfolio.sqlite";

export const PORT = Number(Bun.env.API_PORT ?? 3001);
export const PUBLIC_URL = Bun.env.PUBLIC_URL ?? "http://localhost:3000";
export const DB_PATH = isAbsolutePath(dbPath) ? dbPath : joinPath(ROOT_DIR, dbPath);
export const JWT_SECRET = Bun.env.JWT_SECRET ?? "dev-bun-portfolio-secret";
export const JWT_TTL_SECONDS = Number(Bun.env.JWT_TTL_SECONDS ?? 604800);
export const ADMIN_USERNAME = Bun.env.ADMIN_USERNAME ?? "admin";
export const ADMIN_PASSWORD = Bun.env.ADMIN_PASSWORD ?? "admin";
export const DEFAULT_GITHUB_USERNAME = Bun.env.GITHUB_USERNAME ?? "octocat";

export const CORS_ORIGINS = (Bun.env.CORS_ORIGINS ?? `${PUBLIC_URL},http://localhost:3000,http://localhost:5173`)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

export const SESSION_COOKIE = "session";
export const THEME_COOKIE = "theme";
export const SESSION_TTL = JWT_TTL_SECONDS;
export const GITHUB_CACHE_TTL = 1000 * 60 * 60;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
