import { BaseModel, column } from '@adonis/lucid/orm'

export default class ActivityLog extends BaseModel {
  static useSoftDelete = false

  @column({ isPrimary: true })
  declare id: number

  @column({ default: '' })
  declare actor: string

  @column()
  declare action: string

  @column({ default: '' })
  declare entity: string

  @column({ columnName: 'entity_id', serializeAs: null })
  declare entityId: number | null

  @column({ default: '' })
  declare details: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: Date

  @column.dateTime({ autoUpdate: true })
  declare updatedAt: Date | null
}
