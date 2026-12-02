import { HttpContext } from '@adonisjs/core/http'
import ActivityLog from '#models/activity_log'

export default class ActivityLogController {
  async index({ view, session, query }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const page = query.page ? Number(query.page) : 1
    const perPage = 15

    const total = await ActivityLog.count('*')
    const logs = await ActivityLog.query()
      .orderBy('created_at', 'desc')
      .paginate(page, perPage)

    const totalPages = Math.ceil(total / perPage)

    return view.render('admin.activity.index', {
      logs: logs.toJSON(),
      page,
      totalPages,
    })
  }
}
