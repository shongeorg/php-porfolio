import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'projects'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments('id').notNullable()
      table.string('title', 255).notNullable()
      table.string('slug', 255).notNullable().unique()
      table.string('description', 500).defaultTo('')
      table.string('url', 500).defaultTo('')
      table.string('repo_url', 500).defaultTo('').nullable()
      table.string('image', 500).defaultTo('')
      table.string('tags', 500).defaultTo('')
      table.integer('featured').defaultTo(0)
      table.integer('is_active').defaultTo(1).notNullable().mapTo('is_active')
      table.integer('sort_order').defaultTo(0).notNullable()
      table.timestamp('created_at').notNullable()
      table.timestamp('updated_at').nullable()
    })

    this.schema.createIndex('idx_projects_active', this.tableName, ['is_active'])
    this.schema.createIndex('idx_projects_featured', this.tableName, ['featured'])
    this.schema.createIndex('projects_slug_key', this.tableName, ['slug'], true)
  }

  async down() {
    this.schema.dropIndex('idx_projects_active', this.tableName)
    this.schema.dropIndex('idx_projects_featured', this.tableName)
    this.schema.dropIndex('projects_slug_key', this.tableName)
    this.schema.dropTable(this.tableName)
  }
}
