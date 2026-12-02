import { type HttpContext } from "@adonisjs/core/http";
import env from "#start/env";
import Project from "#models/project";

export default class SitemapController {
  async index({ response }: HttpContext) {
    const projects = await Project.query().where("is_active", 1);
    const baseUrl = env.get("APP_URL");
    const paths = [
      "/",
      "/about",
      "/projects",
      ...projects.map((project) => "/projects/" + project.slug),
    ];
    const urls = paths.map((path) => {
      const location = new URL(path, baseUrl).toString();
      return "<url><loc>" + location + "</loc></url>";
    });
    const xml =
      '<?xml version="1.0" encoding="UTF-8"?>' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      urls.join("") +
      "</urlset>";

    return response.header("Content-Type", "application/xml; charset=utf-8").send(xml);
  }
}
