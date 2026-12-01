import { THEME_COOKIE } from "./config";
import { readCookie } from "./auth";
import { settingGet } from "./models/setting";

export type Theme = "system" | "light" | "dark";

export function isTheme(value: string | null | undefined): value is Theme {
  return value === "system" || value === "light" || value === "dark";
}

export function resolveTheme(request: Request): Theme {
  const cookie = readCookie(request.headers.get("cookie"), THEME_COOKIE);
  if (isTheme(cookie)) return cookie;
  const saved = settingGet("theme", "system");
  return isTheme(saved) ? saved : "system";
}
