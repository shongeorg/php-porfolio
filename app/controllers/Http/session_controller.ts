import { type HttpContext } from "@adonisjs/core/http";
import Admin from "#models/admin";

export default class SessionController {
  async create({ view, auth, response }: HttpContext) {
    if (auth.use("web").user) return response.redirect().toRoute("admin.dashboard");

    return view.render("admin/auth-layout", {
      title: "Вхід до панелі адміністратора",
      next: "/admin",
    });
  }

  async store({ auth, request, session, response }: HttpContext) {
    const { username, password } = request.only(["username", "password"]);

    try {
      const admin = await Admin.verifyCredentials(String(username || ""), String(password || ""));
      await auth.use("web").login(admin);
      session.flash("notice", "Ви успішно увійшли");
      return response.redirect().toRoute("admin.dashboard");
    } catch {
      session.flash("error", "Неправильний логін або пароль");
      return response.redirect().back();
    }
  }

  async destroy({ auth, session, response }: HttpContext) {
    await auth.use("web").logout();
    session.flash("notice", "Ви вийшли з панелі адміністратора");
    return response.redirect().toRoute("home");
  }
}
