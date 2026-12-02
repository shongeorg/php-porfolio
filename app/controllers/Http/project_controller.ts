import { type HttpContext } from "@adonisjs/core/http";
import Project from "#models/project";
import Setting from "#models/setting";
import projectValidator from "#validators/project";

function serializeProject(project: Project) {
  return {
    ...project.serialize(),
    tags: String(project.tags || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  };
}

export default class ProjectController {
  async index({ view, request }: HttpContext) {
    const qs = request.qs()
    const requestedPage = Math.max(1, Number(qs.page) || 1)
    const perPage = 9
    const search = typeof qs.search === "string" ? qs.search.trim() : ""
    const query = Project.query().where("is_active", 1)

    if (search) {
      query.where((builder) => {
        builder
          .where("title", "like", "%" + search + "%")
          .orWhere("description", "like", "%" + search + "%")
      })
    }

    const [rows, count] = await Promise.all([
      Setting.all(),
      query.clone().count("* as total"),
    ])
    const settings = Object.fromEntries(rows.map(({ key, value }) => [key, value]))
    const total = Number(count[0]?.$extras.total || 0)
    const totalPages = Math.max(1, Math.ceil(total / perPage))
    const page = Math.min(requestedPage, totalPages)
    const projects = await query
      .orderBy("featured", "desc")
      .orderBy("sort_order", "asc")
      .forPage(page, perPage)

    return view.render("pages/projects", {
      projects: projects.map(serializeProject),
      page,
      pageNumbers: Array.from({ length: totalPages }, (_, index) => index + 1),
      totalPages,
      total,
      search,
      settings,
    })
  }
  async show({ params, view, response }: HttpContext) {
    const [project, rows] = await Promise.all([Project.findBy("slug", params.slug), Setting.all()]);
    const settings = Object.fromEntries(rows.map(({ key, value }) => [key, value]));

    if (!project || !project.isActive) {
      response.status(404);
      return view.render("pages/errors/not_found", { settings });
    }

    const related = await Project.query()
      .where("is_active", 1)
      .where("featured", 1)
      .whereNot("id", project.id)
      .limit(3);

    return view.render("pages/project-detail", {
      project: serializeProject(project),
      related: related.map(serializeProject),
      settings,
    });
  }

  async adminIndex({ view, auth }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі адміністратора",
        next: "/admin/login",
      });
    }

    const projects = await Project.query().orderBy("featured", "desc").orderBy("sort_order", "asc");

    return view.render("admin/projects/index", {
      projects: projects.map((project) => project.serialize()),
    });
  }

  async create({ view, auth, request }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі адміністратора",
        next: "/admin/login",
      });
    }

    return view.render("admin/projects/new", {
      values: {
        title: "",
        slug: "",
        description: "",
        url: "",
        repoUrl: "",
        image: "",
        tags: "",
        featured: 0,
        isActive: 1,
        sortOrder: 0,
      },
      csrf: request.csrfToken,
    });
  }

  async store({ request, auth, session, response }: HttpContext) {
    if (!auth.use("web").user) return response.redirect().toRoute("admin.login");

    const payload = await request.validateUsing(projectValidator);
    await Project.create({
      ...payload,
      featured: payload.featured === "on" || payload.featured === "1" ? 1 : 0,
      isActive: payload.isActive === "0" ? 0 : 1,
      sortOrder: Number(payload.sortOrder || 0),
    });

    session.flash("notice", "Проєкт успішно створено");
    return response.redirect().toRoute("admin.projects");
  }

  async showAdmin({ params, view, auth, request }: HttpContext) {
    if (!auth.use("web").user) {
      return view.render("admin/auth-layout", {
        title: "Вхід до панелі адміністратора",
        next: "/admin/login",
      });
    }

    const project = await Project.findOrFail(Number(params.id));
    return view.render("admin/projects/edit", {
      project: project.serialize(),
      csrf: request.csrfToken,
    });
  }

  async update({ params, request, auth, session, response }: HttpContext) {
    if (!auth.use("web").user) return response.redirect().toRoute("admin.login");

    const project = await Project.findOrFail(Number(params.id));
    const payload = await request.validateUsing(projectValidator);
    project.merge({
      ...payload,
      featured: payload.featured === "on" || payload.featured === "1" ? 1 : 0,
      isActive: payload.isActive === "0" ? 0 : 1,
      sortOrder: Number(payload.sortOrder || 0),
    });

    await project.save();
    session.flash("notice", "Проєкт успішно оновлено");
    return response.redirect().toRoute("admin.projects");
  }

  async destroy({ params, auth, session, response }: HttpContext) {
    if (!auth.use("web").user) return response.redirect().toRoute("admin.login");

    const project = await Project.findOrFail(Number(params.id));
    await project.delete();
    session.flash("notice", "Проєкт видалено");
    return response.redirect().toRoute("admin.projects");
  }
}
