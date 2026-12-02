import { BaseModel, column } from "@adonisjs/lucid/orm";
import { DateTime } from "luxon";

export default class ActivityLog extends BaseModel {
  static table = "activity_log";

  @column({ isPrimary: true })
  declare id: number;

  @column()
  declare actor: string;

  @column()
  declare action: string;

  @column()
  declare entity: string;

  @column({ columnName: "entity_id", serializeAs: null })
  declare entityId: number | null;

  @column()
  declare details: string;

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime;
}
