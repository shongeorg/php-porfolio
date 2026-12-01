import { redirect } from "@sveltejs/kit";
import { api, cookieHeader, formDataFrom } from "$lib/server/api";
import type { RequestHandler } from "./$types";

export const POST: RequestHandler = async ({ request, cookies }) => {
  const form = await request.formData();
  await api("/api/auth/logout", {
    method: "POST",
    body: formDataFrom(form),
    cookie: cookieHeader(cookies),
  });
  cookies.delete("session", { path: "/" });
  throw redirect(303, `/admin/login?notice=${encodeURIComponent("Ти вийшов з акаунта.")}`);
};
