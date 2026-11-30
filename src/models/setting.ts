import { db } from "../db";
import type { SettingRow } from "../types";

export function settingGet(key: string, fallback = ""): string {
  const row = db.query("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | null;
  return row?.value ?? fallback;
}

export function settingSet(key: string, value: string): void {
  db.query(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  ).run(key, value);
}

export function settingAll(): SettingRow[] {
  return db.query("SELECT key, value FROM settings ORDER BY key").all() as SettingRow[];
}

export function settingMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const row of settingAll()) map[row.key] = row.value;
  return map;
}
