import { readFormData } from "h3";

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, "id") ?? "";
  const form = await readFormData(event);
  const response = await backendFetch(event, `/api/admin/projects/${id}`, { method: "POST", body: form });
  if (!response.ok) {
    const failure = await backendFailure(response);
    setResponseStatus(event, failure.status);
    return { message: failure.message, errors: failure.errors, values: failure.values };
  }
  const payload = (await response.json()) as { notice?: string };
  return { notice: payload.notice ?? "Проєкт оновлено." };
});
