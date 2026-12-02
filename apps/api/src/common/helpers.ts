import type { FastifyRequest } from "fastify";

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

export function idOf(value: string): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function readForm(request: FastifyRequest): Promise<FormData> {
  const type = request.headers["content-type"] ?? "";
  const form = new FormData();

  if (type.includes("multipart/form-data")) {
    for await (const part of request.parts()) {
      if (part.type === "file") {
        const buffer = await part.toBuffer();
        form.set(part.fieldname, new File([new Uint8Array(buffer)], part.filename, { type: part.mimetype }));
      } else {
        form.set(part.fieldname, String(part.value));
      }
    }
    return form;
  }

  if (type.includes("application/json")) {
    const data = request.body as Record<string, unknown> | null;
    if (data && typeof data === "object") {
      for (const [key, value] of Object.entries(data)) {
        if (value === null || value === undefined) continue;
        form.set(key, typeof value === "string" ? value : String(value));
      }
    }
    return form;
  }

  const data = request.body as Record<string, unknown> | null;
  if (data && typeof data === "object") {
    for (const [key, value] of Object.entries(data)) {
      if (value === null || value === undefined) continue;
      form.set(key, typeof value === "string" ? value : String(value));
    }
  }
  return form;
}
