import { joinPath } from "../backend/src/paths";

const root = decodeURIComponent(new URL("../", import.meta.url).pathname).replace(/\/+$/, "");
const frontend = joinPath(root, "frontend2");
const frontendPort = Bun.env.FRONTEND_PORT ?? "3000";
const env = { ...Bun.env, API_URL: Bun.env.API_URL ?? `http://localhost:${Bun.env.API_PORT ?? "3001"}` };

const backend = Bun.spawn(["bun", "--watch", "backend/src/index.ts"], {
  cwd: root,
  env,
  stdout: "inherit",
  stderr: "inherit",
  stdin: "inherit",
});

const web = Bun.spawn(["bun", "run", "dev", "--", "--port", frontendPort], {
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
