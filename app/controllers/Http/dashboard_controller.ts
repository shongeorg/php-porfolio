import { type HttpContext } from "@adonisjs/core/http";
import Project from "#models/project";
import Setting from "#models/setting";
import ActivityLog from "#models/activity_log";

export default class DashboardController {
  async index({ view, auth }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі адміністратора",
        next: "/admin/login",
      });
    }

    const [projects, activeProjects, featuredProjects, settings, recentActivity, recentProjects] =
      await Promise.all([
        Project.query().count("* as total"),
        Project.query().where("is_active", 1).count("* as total"),
        Project.query().where("featured", 1).count("* as total"),
        Setting.query().count("* as total"),
        ActivityLog.query().orderBy("created_at", "desc").limit(5),
        Project.query().orderBy("updated_at", "desc").limit(5),
      ]);

    return view.render("admin/dashboard", {
      totalProjects: Number(projects[0]?.$extras.total || 0),
      activeProjects: Number(activeProjects[0]?.$extras.total || 0),
      featuredProjects: Number(featuredProjects[0]?.$extras.total || 0),
      totalSettings: Number(settings[0]?.$extras.total || 0),
      recentActivity: recentActivity.map((item) => item.serialize()),
      recentProjects: recentProjects.map((project) => project.serialize()),
    });
  }
}
