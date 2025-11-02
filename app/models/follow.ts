import { DateTime } from 'luxon'
import { BaseModel, belongsTo, column } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Follow extends BaseModel {
  static table = 'follows'

  @column({ isPrimary: true })
  declare followerId: number // celui qui suit

  @column({ isPrimary: true })
  declare followingId: number // celui qui est suivi

  @column()
  declare status: 'pending' | 'approved' | 'denied'

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @belongsTo(() => User, { foreignKey: 'followerId' })
  declare follower: BelongsTo<typeof User>

  @belongsTo(() => User, { foreignKey: 'followingId' })
  declare following: BelongsTo<typeof User>
}