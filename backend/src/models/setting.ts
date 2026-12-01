import { eq } from "drizzle-orm";
import { db } from "../db/client";
import { settings, type SettingRow } from "../db/schema";

export function settingGet(key: string, fallback = ""): string {
  const row = db.select({ value: settings.value }).from(settings).where(eq(settings.key, key)).get();
  return row?.value ?? fallback;
}

export function settingSet(key: string, value: string): void {
  db.insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } })
    .run();
}

export function settingAll(): SettingRow[] {
  return db.select().from(settings).all();
}

export function settingMap(): Record<string, string> {
  const map: Record<string, string> = {};
  for (const row of settingAll()) map[row.key] = row.value;
  return map;
}
