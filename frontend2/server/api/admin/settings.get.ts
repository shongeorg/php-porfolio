export default defineEventHandler((event) => proxyBackend(event, "/api/admin/settings"));
