import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Follow from '#models/follow'
import Block from '#models/block'

export default class SuggestionsMiddleware {
  public async handle({ auth, view }: HttpContext, next: () => Promise<void>) {
    if (auth && auth.user) {
      const currentUser = auth.user

      const followingIds = await Follow.query()
        .where('follower_id', Number(currentUser.id))
        .select('following_id as followingId')
        .then(rows => rows.map(r => r.followingId))

      const blockedIds = await Block.query()
        .where('blocker_id', Number(currentUser.id))
        .select('blocked_id as blockedId')
        .then(rows => rows.map(r => r.blockedId))

      const blockedMeIds = await Block.query()
        .where('blocked_id', Number(currentUser.id))
        .select('blocker_id as blockerId')
        .then(rows => rows.map(r => r.blockerId))

      const excludedIds: number[] = [
        Number(currentUser.id),
        ...followingIds,
        ...blockedIds,
        ...blockedMeIds,
      ]

      const suggestions = await User.query()
        .whereNotIn('users.id' as any, excludedIds)
        .orderByRaw('RANDOM()')
        .limit(5)

      view.share({ suggestions })
    } else {
      view.share({ suggestions: [] })
    }

    await next()
  }
}
