import { type HttpContext } from "@adonisjs/core/http";
import Project from "#models/project";
import Setting from "#models/setting";

export default class AboutController {
  async index({ view }: HttpContext) {
    const [rows, count] = await Promise.all([
      Setting.all(),
      Project.query().where("is_active", 1).count("* as total"),
    ]);
    const settings = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

    return view.render("pages/about", {
      settings,
      totalProjects: Number(count[0]?.$extras.total || 0),
    });
  }
}
