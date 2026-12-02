import { HttpContext } from '@adonisjs/core/http'

export default class GithubController {
  async index({ view, session }: HttpContext) {
    // In a real app, you'd fetch this from the GitHub API
    // For now, we'll use static data
    const username = session?.githubUsername || 'octocat'

    return view.render('pages.github', { username })
  }
}
