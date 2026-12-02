import type { Context } from "hono";

export async function readForm(request: Request): Promise<FormData> {
  const type = request.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const form = new FormData();
    const data = (await request.json()) as Record<string, unknown> | null;
    if (data && typeof data === "object") {
      for (const [key, value] of Object.entries(data)) {
        if (value === null || value === undefined) continue;
        form.set(key, typeof value === "string" ? value : String(value));
      }
    }
    return form;
  }
  return (await request.formData()) as unknown as FormData;
}

export function unauthorized(c: Context): Response {
  return c.json({ error: "unauthorized", message: "Потрібен вхід до адмінки." }, 401);
}

export function csrfFailed(c: Context): Response {
  return c.json({ error: "csrf", message: "Сесія форми застаріла. Онови сторінку й спробуй ще раз." }, 403);
}

export function notFound(c: Context, message: string): Response {
  return c.json({ error: "not_found", message }, 404);
}

export function unprocessable(
  c: Context,
  errors: string[],
  values: Record<string, unknown>,
): Response {
  return c.json({ error: "validation", message: "Перевір форму.", errors, values }, 422);
}
