import { type HttpContext } from "@adonisjs/core/http";

export default class RobotsController {
  async index({ response }: HttpContext) {
    const body = ["User-agent: *", "Disallow: /admin", "Disallow: /admin/", ""].join("\n");
    return response.header("Content-Type", "text/plain; charset=utf-8").send(body);
  }
}
