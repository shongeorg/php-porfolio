import { BaseModel, column } from '@adonisjs/lucid/orm'
import hash from '@adonisjs/core/services/hash'

export default class Admin extends BaseModel {
  static useSoftDelete = false

  @column({ isPrimary: true })
  declare id: number

  @column({ unique: true })
  declare username: string

  @column({ serializeAs: null })
  declare passwordHash: string

  @column.dateTime({ autoCreate: true })
  declare createdAt: Date

  @column.dateTime({ autoUpdate: true })
  declare updatedAt: Date | null

  /**
   * The attribute name for the password column.
   */
  static passwordColumnName = 'passwordHash'

  /**
   * The UID to be used to find an admin by.
   */
  static uid = ['username']

  /**
   * Hash the password before saving.
   */
  @column.preprocessor
  static async hashPassword(admin: Admin, password: string) {
    admin.passwordHash = await hash.make(password)
  }
}
