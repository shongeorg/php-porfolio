import { BaseModel, column } from "@adonisjs/lucid/orm";
import { DateTime } from "luxon";
import hash from "@adonisjs/core/services/hash";
import { withAuthFinder } from "@adonisjs/auth/mixins/lucid";

export default class Admin extends withAuthFinder(hash, {
  uids: ["username"],
  passwordColumnName: "passwordHash",
})(BaseModel) {
  @column({ isPrimary: true })
  declare id: number;

  @column()
  declare username: string;

  @column({ serializeAs: null })
  declare passwordHash: string;

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime;
}
