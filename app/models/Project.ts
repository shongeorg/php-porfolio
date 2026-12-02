import { BaseModel, column } from "@adonisjs/lucid/orm";
import { DateTime } from "luxon";

export default class Project extends BaseModel {
  @column({ isPrimary: true })
  declare id: number;

  @column()
  declare title: string;

  @column()
  declare slug: string;

  @column()
  declare description: string;

  @column()
  declare url: string;

  @column()
  declare repoUrl: string | null;

  @column()
  declare image: string;

  @column()
  declare tags: string;

  @column()
  declare featured: number;

  @column()
  declare isActive: number;

  @column()
  declare sortOrder: number;

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime;

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime | null;
}
