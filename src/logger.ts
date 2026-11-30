import type { BunRequest } from "bun";

type Handler = (req: BunRequest) => Response | Promise<Response>;

export function logLine(method: string, path: string, status: number, duration: number): void {
  const time = new Date().toISOString().slice(11, 19);
  console.log(`[${time}] ${method.padEnd(6)} ${path} ${status} ${duration.toFixed(1)}ms`);
}

export function withLog(handler: Handler): Handler {
  return async (req) => {
    const started = performance.now();
    const url = new URL(req.url);
    try {
      const response = await handler(req);
      logLine(req.method, url.pathname + url.search, response.status, performance.now() - started);
      return response;
    } catch (error) {
      logLine(req.method, url.pathname, 500, performance.now() - started);
      throw error;
    }
  };
}
