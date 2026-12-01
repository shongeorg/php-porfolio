import { joinPath } from "../backend/src/paths";

const root = decodeURIComponent(new URL("../", import.meta.url).pathname).replace(/\/+$/, "");
const frontend = joinPath(root, "frontend");
const build = joinPath(frontend, "build", "index.js");

if (!(await Bun.file(build).exists())) {
  throw new Error("Немає збірки фронтенду. Спочатку виконай: bun run build");
}

const env = {
  ...Bun.env,
  API_URL: Bun.env.API_URL ?? `http://localhost:${Bun.env.API_PORT ?? "3001"}`,
  BODY_SIZE_LIMIT: Bun.env.BODY_SIZE_LIMIT ?? "6M",
  PORT: Bun.env.FRONTEND_PORT ?? "3000",
  ORIGIN: Bun.env.PUBLIC_URL ?? `http://localhost:${Bun.env.FRONTEND_PORT ?? "3000"}`,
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
