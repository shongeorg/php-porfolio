import { HttpContext } from '@adonisjs/core/http'
import Project from '#models/project'
import Setting from '#models/setting'
import ActivityLog from '#models/activity_log'

export default class DashboardController {
  async index({ view, session }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const totalProjects = await Project.query().count('*')
    const activeProjects = await Project.query().where('is_active', 1).count('*')
    const featuredProjects = await Project.query().where('featured', 1).count('*')
    const totalSettings = await Setting.query().count('*')

    // Recent activity
    const recentActivity = await ActivityLog.query()
      .orderBy('created_at', 'desc')
      .limit(5)
      .fetch()

    return view.render('admin.dashboard', {
      totalProjects: totalProjects || 0,
      activeProjects: activeProjects || 0,
      featuredProjects: featuredProjects || 0,
      totalSettings: totalSettings || 0,
      recentActivity: recentActivity.toJSON(),
    })
  }
}
