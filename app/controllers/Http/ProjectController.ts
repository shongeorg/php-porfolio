import { HttpContext } from '@adonisjs/core/http'
import Project from '#models/project'

export default class ProjectController {
  async index({ view, query }: HttpContext) {
    const page = query.page ? Number(query.page) : 1
    const perPage = 9

    const queryBuilder = Project.query().where('is_active', 1)

    if (query.search) {
      queryBuilder.where('title', 'like', `%${query.search}%`)
    }

    const total = await queryBuilder.count('*')
    const projects = await queryBuilder
      .orderBy('featured', 'desc')
      .orderBy('sort_order', 'asc')
      .paginate(page, perPage)

    const totalPages = Math.ceil(total / perPage)

    return view.render('pages/projects', {
      projects: projects.toJSON(),
      page,
      totalPages,
      search: query.search || '',
    })
  }

  async show({ params, view, session }: HttpContext) {
    const project = await Project.find(params.slug)

    if (!project) {
      return view.render('errors.not_found', { slug: params.slug })
    }

    const related = await Project.query()
      .where('is_active', 1)
      .where('featured', 1)
      .limit(3)
      .fetch()

    return view.render('pages/project-detail', {
      project: project.toJSON(),
      related: related.toJSON(),
    })
  }

  // Admin CRUD methods
  async adminIndex({ view, session }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const projects = await Project.query().orderBy('featured', 'desc').orderBy('sort_order', 'asc').fetch()

    return view.render('admin.projects.index', {
      projects: projects.toJSON(),
      canCreate: session.admin?.can('manage-projects'),
    })
  }

  async create({ view, session }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const emptyValues = {
      title: '',
      slug: '',
      description: '',
      url: '',
      repoUrl: '',
      image: '',
      tags: '',
      featured: 0,
      isActive: 1,
      sortOrder: 0,
    }

    return view.render('admin.projects.new', {
      values: emptyValues,
      csrf: session.csrfToken,
    })
  }

  async store({ request, session, response }: HttpContext) {
    if (!session.admin) {
      return response.redirect().back()
    }

    const validator = await request.validateUsing(using('app/validators/project'))

    const project = await Project.create({
      ...validator.validatedData,
      isActive: validator.validatedData.isActive === 'on' ? 1 : 0,
    })

    await project.load('*')

    session.flash('notice', 'Проєкт успішно створено')

    return response.redirect().toRoute('admin.projects')
  }

  async showAdmin({ params, view, session }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const project = await Project.findOrFail(params.id)

    return view.render('admin.projects.edit', {
      project: project.toJSON(),
      csrf: session.csrfToken,
    })
  }

  async update({ params, request, session, response }: HttpContext) {
    if (!session.admin) {
      return response.redirect().back()
    }

    const project = await Project.findOrFail(params.id)

    const validator = await request.validateUsing(using('app/validators/project'), {
      source: request.only([
        'title', 'slug', 'description', 'url', 'repoUrl', 'image', 'tags',
        'featured', 'isActive', 'sortOrder',
      ]),
    })

    project.merge({
      ...validator.validatedData,
      isActive: validator.validatedData.isActive === 'on' ? 1 : 0,
    })

    await project.save()

    session.flash('notice', 'Проєкт успішно оновлено')

    return response.redirect().toRoute('admin.projects')
  }

  async destroy({ params, session, response }: HttpContext) {
    if (!session.admin) {
      return response.redirect().back()
    }

    const project = await Project.findOrFail(params.id)
    await project.delete()

    session.flash('notice', 'Проєкт успішно видалено')

    return response.redirect().toRoute('admin.projects')
  }
}
