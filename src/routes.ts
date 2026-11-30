import { PUBLIC_DIR, UPLOADS_DIR } from "./config";
import { withLog } from "./logger";
import { joinPath } from "./paths";
import { adminController } from "./controllers/admin";
import { apiController } from "./controllers/api";
import { publicController } from "./controllers/public";

const publicFile = (name: string) => Bun.file(joinPath(PUBLIC_DIR, name));

export const routes = {
  "/": withLog((req) => publicController.home(req)),
  "/projects": withLog((req) => publicController.projects(req)),
  "/projects/:slug": withLog((req) => publicController.projectDetail(req)),
  "/github": withLog((req) => publicController.github(req)),
  "/about": withLog((req) => publicController.about(req)),
  "/theme": { POST: withLog((req) => publicController.theme(req)) },
  "/sitemap.xml": withLog((req) => publicController.sitemap(req)),
  "/robots.txt": withLog((req) => publicController.robots(req)),

  "/style.css": publicFile("style.css"),
  "/favicon.svg": publicFile("favicon.svg"),
  "/uploads/*": { dir: UPLOADS_DIR },

  "/admin/login": {
    GET: withLog((req) => adminController.loginPage(req)),
    POST: withLog((req) => adminController.login(req)),
  },
  "/admin/logout": { POST: withLog((req) => adminController.logout(req)) },
  "/admin": withLog((req) => adminController.dashboard(req)),
  "/admin/projects": withLog((req) => adminController.projects(req)),
  "/admin/projects/new": {
    GET: withLog((req) => adminController.newProjectPage(req)),
    POST: withLog((req) => adminController.createProject(req)),
  },
  "/admin/projects/:id/edit": {
    GET: withLog((req) => adminController.editProjectPage(req)),
    POST: withLog((req) => adminController.updateProject(req)),
  },
  "/admin/projects/:id/delete": {
    POST: withLog((req) => adminController.removeProject(req)),
  },
  "/admin/settings": {
    GET: withLog((req) => adminController.settingsPage(req)),
    POST: withLog((req) => adminController.saveSettings(req)),
  },
  "/admin/activity": withLog((req) => adminController.activity(req)),

  "/api/projects": { GET: withLog((req) => apiController.projects(req)) },
  "/api/projects/:slug": { GET: withLog((req) => apiController.project(req)) },
  "/api/github": { GET: withLog((req) => apiController.github(req)) },
  "/api/health": { GET: withLog(() => apiController.health()) },

  "/*": withLog((req) => publicController.notFound(req)),
};

export type Routes = typeof routes;
