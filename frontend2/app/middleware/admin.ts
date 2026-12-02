export default defineNuxtRouteMiddleware(async (to) => {
  const session = await getSession();
  if (!session.admin && to.path !== "/admin/login") {
    return navigateTo(`/admin/login?next=${encodeURIComponent(to.fullPath)}`);
  }
  if (session.admin && to.path === "/admin/login") {
    return navigateTo("/admin");
  }
});
