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
        .select('following_id')
        .then(rows => rows.map(r => r.followingId).filter(Boolean))

      const blockedIds = await Block.query()
        .where('blocker_id', Number(currentUser.id))
        .select('blocked_id')
        .then(rows => rows.map(r => r.blockedId).filter(Boolean))

      const blockedMeIds = await Block.query()
        .where('blocked_id', Number(currentUser.id))
        .select('blocker_id')
        .then(rows => rows.map(r => r.blockerId).filter(Boolean))

      const excludedIds = [
        Number(Number(currentUser.id)),
        ...followingIds,
        ...blockedIds,
        ...blockedMeIds,
      ].filter(Boolean) 

      const query = User.query().orderByRaw('RANDOM()').limit(5)

      if (excludedIds.length > 0) {
        query.whereNotIn('id', excludedIds)
      }

      const suggestions = await query


      view.share({ suggestions })
    } else {
      view.share({ suggestions: [] })
    }

    await next()
  }
}
