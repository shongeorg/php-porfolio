import type { HttpContext } from "@adonisjs/core/http";

export default class NewAccountController {
  async create({ response }: HttpContext) {
    return response.redirect().toRoute("admin.login");
  }

  async store({ response }: HttpContext) {
    return response.redirect().toRoute("admin.login");
  }
}
