import { getRouterParam } from "h3";

export default defineEventHandler((event) => proxyBackend(event, `/api/${getRouterParam(event, "path") ?? ""}`));
