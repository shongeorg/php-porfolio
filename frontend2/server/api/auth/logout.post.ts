import { deleteCookie, readFormData, sendRedirect } from "h3";

export default defineEventHandler(async (event) => {
  const form = await readFormData(event);
  await backendFetch(event, "/api/auth/logout", { method: "POST", body: form }).catch(() => null);
  deleteCookie(event, "session", { path: "/" });
  return sendRedirect(event, `/admin/login?notice=${encodeURIComponent("Ти вийшов з акаунта.")}`, 303);
});
