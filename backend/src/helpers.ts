const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z",
  и: "y", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
  р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch",
  ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};

export function slugify(value: string): string {
  const base = value
    .toLowerCase()
    .split("")
    .map((char) => TRANSLIT[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return base || `project-${Date.now().toString(36)}`;
}

export function splitTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);
}

export function safePath(value: string | null | undefined, fallback = "/"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return fallback;
  return value;
}

export function formString(form: FormData, key: string, fallback = ""): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : fallback;
}

export function formInt(form: FormData, key: string, fallback = 0): number {
  const value = Number(formString(form, key));
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
}

export function formFlag(form: FormData, key: string): number {
  const value = form.get(key);
  if (typeof value !== "string") return 0;
  return ["1", "on", "true", "yes"].includes(value.trim().toLowerCase()) ? 1 : 0;
}

export function withQuery(path: string, params: Record<string, string>): string {
  const search = new URLSearchParams(params);
  const query = search.toString();
  return query ? `${path}${path.includes("?") ? "&" : "?"}${query}` : path;
}
