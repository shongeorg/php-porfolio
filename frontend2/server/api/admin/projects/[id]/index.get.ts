export default defineEventHandler((event) => proxyBackend(event, `/api/admin/projects/${getRouterParam(event, "id") ?? ""}`));
