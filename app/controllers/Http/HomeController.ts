import { HttpContext } from '@adonisjs/core/http'
import Project from '#models/project'

export default class HomeController {
  async index({ view }: HttpContext) {
    const projects = await Project.query()
      .where('is_active', 1)
      .orderBy('featured', 'desc')
      .orderBy('sort_order', 'asc')
      .limit(6)

    return view.render('pages/home', {
      projects: projects.map((project) => project.serialize()),
    })
  }
}
