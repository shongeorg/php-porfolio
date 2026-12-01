type SetLike = { status?: number | string };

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

export function setStatus(set: SetLike, code: number): void {
  set.status = code;
}

export function unauthorized(set: SetLike): { error: string; message: string } {
  set.status = 401;
  return { error: "unauthorized", message: "Потрібен вхід до адмінки." };
}

export function csrfFailed(set: SetLike): { error: string; message: string } {
  set.status = 403;
  return { error: "csrf", message: "Сесія форми застаріла. Онови сторінку й спробуй ще раз." };
}

export function notFound(set: SetLike, message: string): { error: string; message: string } {
  set.status = 404;
  return { error: "not_found", message };
}

export function unprocessable(
  set: SetLike,
  errors: string[],
  values: Record<string, unknown>,
): { error: string; message: string; errors: string[]; values: Record<string, unknown> } {
  set.status = 422;
  return { error: "validation", message: "Перевір форму.", errors, values };
}
