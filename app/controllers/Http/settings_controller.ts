import { type HttpContext } from "@adonisjs/core/http";
import Setting from "#models/setting";
import settingsValidator from "#validators/settings";

export default class SettingsController {
  async edit({ view, auth }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі адміністратора",
        next: "/admin/login",
      });
    }

    const rows = await Setting.all();
    const stored = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

    return view.render("admin/settings/edit", {
      values: {
        siteTitle: stored.site_title || "",
        siteTagline: stored.site_tagline || "",
        githubUsername: stored.github_username || "",
      },
    });
  }

  async update({ request, auth, session, response }: HttpContext) {
    if (!auth.use("web").user) return response.redirect().toRoute("admin.login");

    const payload = await request.validateUsing(settingsValidator);
    const values = {
      site_title: payload.siteTitle,
      site_tagline: payload.siteTagline,
      github_username: payload.githubUsername,
    };

    for (const [key, value] of Object.entries(values)) {
      await Setting.updateOrCreate({ key }, { value });
    }

    session.flash("notice", "Налаштування збережено");
    return response.redirect().toPath("/admin/settings");
  }
}
