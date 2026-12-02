import { HttpContext } from '@adonisjs/core/http'
import Setting from '#models/setting'

export default class SettingsController {
  async edit({ view, session }: HttpContext) {
    if (!session.admin) {
      return view.render('admin.auth-layout', {
        title: 'Вхід до адмінки',
        next: '/admin/login',
      })
    }

    const settings = await Setting.query().fetch()

    const settingsMap: Record<string, string> = {}
    settings.toJSON().forEach((s: any) => {
      settingsMap[s.key] = s.value
    })

    return view.render('admin.settings.edit', {
      values: settingsMap,
      csrf: session.csrfToken,
    })
  }

  async update({ request, session, response }: HttpContext) {
    if (!session.admin) {
      return response.redirect().back()
    }

    const validator = await request.validateUsing(using('app/validators/settings'))

    const updateData: Record<string, string> = {}
    Object.keys(validator.validatedData).forEach((key) => {
      updateData[key] = validator.validatedData[key]
    })

    // Save or update settings
    for (const [key, value] of Object.entries(updateData)) {
      await Setting.upsert({ key, value }, ['key'])
    }

    session.flash('notice', 'Налаштування успішно збережені')

    return response.redirect().toRoute('admin.settings')
  }
}
