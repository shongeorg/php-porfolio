import { BaseModel, column } from '@adonisjs/lucid/orm'

export default class Setting extends BaseModel {
  static useSoftDelete = false

  @column({ isPrimary: true })
  declare key: string

  @column()
  declare value: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: Date

  @column.dateTime({ autoUpdate: true })
  declare updatedAt: Date | null
}
