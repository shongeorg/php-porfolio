import { Elysia } from "elysia";

const started = new WeakMap<Request, number>();

export function logLine(method: string, path: string, status: number, duration: number): void {
  const time = new Date().toISOString().slice(11, 19);
  console.log(`[${time}] ${method.padEnd(6)} ${path} ${status} ${duration.toFixed(1)}ms`);
}

export const requestLogger = new Elysia({ name: "request-logger" })
  .onRequest(({ request }) => {
    started.set(request, performance.now());
  })
  .onAfterResponse(({ request, response }) => {
    const url = new URL(request.url);
    const status = response instanceof Response ? response.status : 200;
    logLine(request.method, url.pathname + url.search, status, performance.now() - (started.get(request) ?? performance.now()));
  });
