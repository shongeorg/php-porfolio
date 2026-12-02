import { joinPath } from "../backend/src/paths";

const root = decodeURIComponent(new URL("../", import.meta.url).pathname).replace(/\/+$/, "");
const frontend = joinPath(root, "frontend2");
const build = joinPath(frontend, ".output", "server", "index.mjs");

if (!(await Bun.file(build).exists())) {
  throw new Error("Немає збірки фронтенду. Спочатку виконай: bun run build");
}

const apiUrl = Bun.env.API_URL ?? `http://localhost:${Bun.env.API_PORT ?? "3001"}`;
const siteUrl = Bun.env.PUBLIC_URL ?? `http://localhost:${Bun.env.FRONTEND_PORT ?? "3000"}`;
const env = {
  ...Bun.env,
  API_URL: apiUrl,
  NUXT_API_URL: apiUrl,
  NUXT_PUBLIC_SITE_URL: siteUrl,
  PORT: Bun.env.FRONTEND_PORT ?? "3000",
  NITRO_PORT: Bun.env.FRONTEND_PORT ?? "3000",
  ORIGIN: siteUrl,
};

const backend = Bun.spawn(["bun", "backend/src/index.ts"], {
  cwd: root,
  env,
  stdout: "inherit",
  stderr: "inherit",
  stdin: "inherit",
});

const web = Bun.spawn(["bun", build], {
  cwd: frontend,
  env,
  stdout: "inherit",
  stderr: "inherit",
  stdin: "inherit",
});

function stop(): void {
  backend.kill();
  web.kill();
}

await Promise.race([backend.exited, web.exited]);
stop();
await Promise.allSettled([backend.exited, web.exited]);
