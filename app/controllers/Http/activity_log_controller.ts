import { type HttpContext } from "@adonisjs/core/http";
import ActivityLog from "#models/activity_log";

export default class ActivityLogController {
  async index({ view, auth, request }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі керування",
        next: "/admin/login",
      });
    }

    const page = Math.max(1, Number(request.qs().page) || 1);
    const logs = await ActivityLog.query().orderBy("created_at", "desc").paginate(page, 15);

    return view.render("admin/activity/index", {
      logs: logs.toJSON().data,
      page: logs.currentPage,
      totalPages: logs.lastPage,
    });
  }
}
