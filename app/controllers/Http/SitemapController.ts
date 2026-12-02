import { HttpContext } from '@adonisjs/core/http'
import Project from '#models/project'

export default class SitemapController {
  async index({ view }: HttpContext) {
    const projects = await Project.query().where('is_active', 1).fetch()

    const urls = projects.toJSON().map((project) => ({
      url: `/projects/${project.slug}`,
      lastmod: project.updatedAt ? new Date(project.updatedAt).toISOString() : new Date(project.createdAt).toISOString(),
      changefreq: 'monthly' as const,
      priority: 0.7,
    }))

    const baseUrls = [
      { url: '/', lastmod: new Date().toISOString(), changefreq: 'daily', priority: 1.0 },
      { url: '/projects', lastmod: new Date().toISOString(), changefreq: 'daily', priority: 0.8 },
      { url: '/github', lastmod: new Date().toISOString(), changefreq: 'monthly', priority: 0.5 },
      { url: '/about', lastmod: new Date().toISOString(), changefreq: 'yearly', priority: 0.3 },
    ]

    const allUrls = [...baseUrls, ...urls]

    return view.render('pages.sitemap', { urls: allUrls })
  }
}
