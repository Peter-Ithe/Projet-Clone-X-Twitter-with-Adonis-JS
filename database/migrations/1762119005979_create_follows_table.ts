import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'follows'

  public async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.bigInteger('follower_id').notNullable()
        .references('id').inTable('users').onDelete('CASCADE')

      table.bigInteger('following_id').notNullable()
        .references('id').inTable('users').onDelete('CASCADE')

      table.enu('status', ['pending', 'approved', 'denied'], {
        useNative: true,
        enumName: 'follow_status',
      })
      .notNullable()
      .defaultTo('approved')

      table.timestamp('created_at', { useTz: true }).notNullable().defaultTo(this.now())

      table.primary(['follower_id', 'following_id'])

      table.check('follower_id <> following_id')

      table.index(['following_id', 'status'])
      table.index(['follower_id', 'status'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}