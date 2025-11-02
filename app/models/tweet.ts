// app/models/tweet.ts
import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import User from '#models/user'
import Like from '#models/like'

export default class Tweet extends BaseModel {
  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare body: string | null

  @column({ columnName: 'media_url' })
  declare mediaUrl: string | null

  @column()
  declare parentId: number | null

  @column()
  declare likesCount: number

  @column()
  declare retweetsCount: number

  @column()
  declare repliesCount: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @column.dateTime()
  declare deletedAt: DateTime | null

  // L'auteur du tweet
  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>

  // Réponses à ce tweet 
  @hasMany(() => Tweet, {
    foreignKey: 'parentId',
  })
  declare replies: HasMany<typeof Tweet>

  // Tweet parent (si c’est une réponse)
  @belongsTo(() => Tweet, {
    foreignKey: 'parentId',
  })
  declare parent: BelongsTo<typeof Tweet>

  @hasMany(() => Like)
  declare likes: HasMany<typeof Like>
}
