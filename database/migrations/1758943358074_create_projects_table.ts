import { BaseSchema } from "@adonisjs/lucid/schema";

export default class extends BaseSchema {
  protected tableName = "projects";

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.increments("id").notNullable();
      table.string("title", 255).notNullable();
      table.string("slug", 255).notNullable().unique();
      table.string("description", 500).defaultTo("");
      table.string("url", 500).defaultTo("");
      table.string("repo_url", 500).defaultTo("").nullable();
      table.string("image", 500).defaultTo("");
      table.string("tags", 500).defaultTo("");
      table.integer("featured").defaultTo(0);
      table.integer("is_active").defaultTo(1).notNullable();
      table.integer("sort_order").defaultTo(0).notNullable();
      table.timestamp("created_at").notNullable();
      table.timestamp("updated_at").nullable();
      table.index(["is_active"], "idx_projects_active");
      table.index(["featured"], "idx_projects_featured");
    });
  }

  async down() {
    this.schema.dropTable(this.tableName);
  }
}
