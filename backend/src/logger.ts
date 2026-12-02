import type { Context, Next } from "hono";

export function logLine(method: string, path: string, status: number, duration: number): void {
  const time = new Date().toISOString().slice(11, 19);
  console.log(`[${time}] ${method.padEnd(6)} ${path} ${status} ${duration.toFixed(1)}ms`);
}

export function requestLogger() {
  return async (c: Context, next: Next): Promise<void> => {
    const started = performance.now();
    await next();
    const url = new URL(c.req.url);
    logLine(c.req.method, url.pathname + url.search, c.res.status, performance.now() - started);
  };
}
