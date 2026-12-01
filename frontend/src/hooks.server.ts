import type { Handle } from "@sveltejs/kit";
import { getSettings } from "$lib/server/api";

const THEMES = new Set(["system", "light", "dark"]);

export const handle: Handle = async ({ event, resolve }) => {
  const settings = await getSettings();
  const cookieTheme = event.cookies.get("theme");
  const savedTheme = settings.theme ?? "system";
  const theme = cookieTheme && THEMES.has(cookieTheme) ? cookieTheme : THEMES.has(savedTheme) ? savedTheme : "system";
  const accent = /^#[0-9a-fA-F]{6}$/.test(settings.accent ?? "") ? settings.accent : "#e8572a";

  return resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace("%theme_attr%", theme === "system" ? "" : ` data-theme="${theme}"`)
        .replace("%accent%", accent),
  });
};
