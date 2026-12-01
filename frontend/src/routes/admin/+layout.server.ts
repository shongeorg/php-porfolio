import { redirect } from "@sveltejs/kit";

export const load = async ({ parent, url }) => {
  const { session } = await parent();
  if (!session.admin && url.pathname !== "/admin/login") {
    throw redirect(303, `/admin/login?next=${encodeURIComponent(url.pathname + url.search)}`);
  }
  return {};
};
