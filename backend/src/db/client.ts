import { $ } from "bun";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { CACHE_DIR, DB_PATH, STORAGE_DIR, UPLOADS_DIR } from "../config";
import * as schema from "./schema";

await $`mkdir -p ${STORAGE_DIR} ${UPLOADS_DIR} ${CACHE_DIR}`.quiet();

export const sqlite = new Database(DB_PATH, { create: true });

sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema });
