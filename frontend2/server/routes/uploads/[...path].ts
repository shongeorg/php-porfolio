import { getRouterParam } from "h3";

export default defineEventHandler((event) => proxyBackend(event, `/uploads/${getRouterParam(event, "path") ?? ""}`));
