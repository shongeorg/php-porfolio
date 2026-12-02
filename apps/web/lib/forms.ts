import type { ApiFailure } from "@portfolio/contracts";
import { backendFetch } from "./server-api";

export type ActionResult = {
  errors?: string[];
  message?: string;
  values?: Record<string, unknown>;
};

export type SubmitOutcome =
  | { ok: true; payload: unknown }
  | { ok: false; result: ActionResult };

export async function submitForm(path: string, formData: FormData): Promise<SubmitOutcome> {
  const response = await backendFetch(path, { method: "POST", body: formData });
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as ApiFailure | null;
    return {
      ok: false,
      result: {
        message: payload?.message ?? "Не вдалося виконати запит.",
        errors: payload?.errors?.length ? payload.errors : payload?.message ? [payload.message] : [],
        values: payload?.values,
      },
    };
  }
  return { ok: true, payload: await response.json().catch(() => ({})) };
}
