import { type HttpContext } from "@adonisjs/core/http";
import Project from "#models/project";
import Setting from "#models/setting";

function serializeProject(project: Project) {
  return {
    ...project.serialize(),
    tags: String(project.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

export default class HomeController {
  async index({ view }: HttpContext) {
    const [projects, count, rows] = await Promise.all([
      Project.query()
        .where("is_active", 1)
        .orderBy("featured", "desc")
        .orderBy("sort_order", "asc")
        .limit(3),
      Project.query().where("is_active", 1).count("* as total"),
      Setting.all(),
    ]);
    const settings = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

    return view.render("pages/home", {
      projects: projects.map(serializeProject),
      totalProjects: Number(count[0]?.$extras.total || 0),
      settings,
    });
  }
}
