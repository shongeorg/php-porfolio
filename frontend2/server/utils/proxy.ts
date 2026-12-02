import { getRequestURL, proxyRequest } from "h3";

export function proxyBackend(event: Parameters<typeof proxyRequest>[0], path: string): Promise<Response> {
  return proxyRequest(event, backendUrl(`${path}${getRequestURL(event).search}`));
}
