import { HttpContext } from '@adonisjs/core/http'

export default class RobotsController {
  async index({ view }: HttpContext) {
    const disallow = []

    return view.render('pages.robots', { disallow })
  }
}
