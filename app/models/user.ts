import { DateTime } from 'luxon'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { BaseModel, column, hasMany } from '@adonisjs/lucid/orm'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import Like from '#models/like'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import Follow from '#models/follow'
import Block from '#models/block'

const AuthFinder = withAuthFinder(() => hash.use('scrypt'), {
  uids: ['email'],
  passwordColumnName: 'password',
})

export default class User extends compose(BaseModel, AuthFinder) {
  @column({ isPrimary: true })
  declare id: bigint

  @column()
  declare email: string

  @column()
  declare username: string

  @column({ serializeAs: null }) // ne pas renvoyer le mot de passe dans les réponses JSON
  declare password: string

  @column()
  declare bio: string | null

  @column({ columnName: 'avatar_url' })
  declare avatarUrl: string | null

  @column({ columnName: 'is_private' })
  declare isPrivate: boolean

  @column.dateTime({ columnName: 'email_verified_at' })
  declare emailVerifiedAt: DateTime | null

  @column.dateTime({ columnName: 'last_login_at' })
  declare lastLoginAt: DateTime | null

  @hasMany(() => Like)
  declare likes: HasMany<typeof Like>

  // Les gens qui ME suivent
  @hasMany(() => Follow, { foreignKey: 'followingId' })
  declare followers: HasMany<typeof Follow>  // <-- Type HasMany, PAS DateTime

  // Les gens que JE suis
  @hasMany(() => Follow, { foreignKey: 'followerId' })
  declare following: HasMany<typeof Follow>

  // Les gens que j'ai bloqués
  @hasMany(() => Block, { foreignKey: 'blockerId' })
  declare blockedUsers: HasMany<typeof Block>

  // Les gens qui m'ont bloqué
  @hasMany(() => Block, { foreignKey: 'blockedId' })
  declare blockedBy: HasMany<typeof Block>

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime
}