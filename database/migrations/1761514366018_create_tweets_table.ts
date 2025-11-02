import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'tweets'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigIncrements('id').primary()
      table.bigInteger('user_id').unsigned().notNullable()
        .references('id').inTable('users').onDelete('CASCADE')
      table.text('body').nullable()
      table.text('media_url').nullable()
      table.bigInteger('parent_id').unsigned().nullable()
        .references('id').inTable('tweets').onDelete('CASCADE')
      table.integer('likes_count').notNullable().defaultTo(0)
      table.integer('retweets_count').notNullable().defaultTo(0)
      table.integer('replies_count').notNullable().defaultTo(0)
      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('updated_at', { useTz: true }).notNullable().defaultTo(this.now())
      table.timestamp('deleted_at', { useTz: true }).nullable()
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}