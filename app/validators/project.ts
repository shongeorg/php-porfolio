import { validator } from '@adonisjs/core/validator'
import { rules } from '@vinejs/vine'

export default validator(
  async (v) => {
    v.refine('title', (val) => val && val.length >= 3, {
      message: 'Назва проєкту має бути не менше 3 символів',
    })

    v.refine('slug', (val) => val && /^[a-z0-9-]+$/.test(val), {
      message: 'Slug повинен містити лише малі літери, цифри та дефіс',
    })

    v.refine('tags', (val) => val && val.split(',').length <= 5, {
      message: 'Максимум 5 тегів',
    })
  },
  (context) => {
    context.source = context.source || {}
    return context.source
  }
)
