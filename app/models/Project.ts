import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Project extends BaseModel {
  static useSoftDelete = false

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare title: string

  @column({ unique: true })
  declare slug: string

  @column({ default: '' })
  declare description: string

  @column({ default: '' })
  declare url: string

  @column({ default: '' })
  declare repoUrl: string | null

  @column({ default: '' })
  declare image: string

  @column({ default: '' })
  declare tags: string

  @column({ default: 0 })
  declare featured: number

  @column({ default: 1 })
  declare isActive: number

  @column({ default: 0 })
  declare sortOrder: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: Date

  @column.dateTime({ autoUpdate: true })
  declare updatedAt: Date | null
}
