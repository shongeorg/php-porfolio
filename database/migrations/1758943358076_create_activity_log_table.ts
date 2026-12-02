import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'activity_log'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('actor', 255).defaultTo('')
      table.string('action', 255).notNullable()
      table.string('entity', 255).defaultTo('')
      table.integer('entity_id').nullable()
      table.string('details', 500).defaultTo('')
      table.timestamp('created_at').notNullable()
    })

    this.schema.createIndex('idx_activity_created', this.tableName, ['created_at'])
  }

  async down() {
    this.schema.dropIndex('idx_activity_created', this.tableName)
    this.schema.dropTable(this.tableName)
  }
}
