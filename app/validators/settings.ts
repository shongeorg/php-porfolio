import { validator } from '@adonisjs/core/validator'
import { rules } from '@vinejs/vine'

export default validator(
  async (v) => {
    v.required('siteTitle', 'Заголовок сайту обовязковий')
    v.required('siteTagline', 'Теглайн сайту обовязковий')
    v.required('githubUsername', 'Username GitHub обовязковий')
  },
  (context) => {
    context.source = context.source || {}
    return context.source
  }
)
