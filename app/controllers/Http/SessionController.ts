import { HttpContext } from '@adonisjs/core/http'
import Admin from '#models/admin'

export default class SessionController {
  async create({ view, session }: HttpContext) {
    if (session.admin) {
      return view.render('admin.dashboard', { title: 'Dashboard' })
    }

    return view.render('admin.auth-layout', {
      title: 'Вхід до адмінки',
      next: '/admin',
    })
  }

  async store({ auth, request, session, response }: HttpContext) {
    const { identifier, password } = request.only(['username', 'password'])

    try {
      await auth.attempt(identifier, password, {
        uids: ['username'],
        passwordColumnName: 'passwordHash',
      })

      session.flash('success', 'Ви успішно увійшли у систему')

      return response.redirect().toRoute('admin.dashboard')
    } catch (error) {
      session.flash('error', 'Невірний логін або пароль')

      return response.redirect().back()
    }
  }

  async destroy({ auth, session, response }: HttpContext) {
    await auth.use('web').logout()

    session.flash('success', 'Ви вийшли з системи')

    return response.redirect().toRoute('home')
  }
}
