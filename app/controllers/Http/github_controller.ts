import { type HttpContext } from "@adonisjs/core/http";
import Setting from "#models/setting";

export default class GithubController {
  async index({ view }: HttpContext) {
    const rows = await Setting.all();
    const settings = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

    return view.render("pages/github", {
      username: settings.github_username || "octocat",
      settings,
    });
  }
}
