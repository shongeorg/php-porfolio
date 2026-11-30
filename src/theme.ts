import type { BunRequest } from "bun";
import { THEME_COOKIE } from "./config";
import { settingGet } from "./models/setting";

export type Theme = "system" | "light" | "dark";

export function isTheme(value: string | null | undefined): value is Theme {
  return value === "system" || value === "light" || value === "dark";
}

export function resolveTheme(req: BunRequest): Theme {
  const cookie = req.cookies.get(THEME_COOKIE);
  if (isTheme(cookie)) return cookie;
  const saved = settingGet("theme", "system");
  return isTheme(saved) ? saved : "system";
}

export function themeAttribute(theme: Theme): string {
  return theme === "system" ? "" : ` data-theme="${theme}"`;
}
