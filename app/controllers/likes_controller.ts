import type { HttpContext } from '@adonisjs/core/http'
import Like from '#models/like'
import Tweet from '#models/tweet'

export default class LikesController {
  async toggle({ auth, params, response }: HttpContext) {
    const user = auth.user!
    const tweetId = params.id
    const tweet = await Tweet.findOrFail(tweetId)

    const existingLike = await Like.query()
      .where('user_id', Number(user.id))
      .andWhere('tweet_id', tweetId)
      .first()

    if (existingLike) {
      await existingLike.delete()
      tweet.likesCount = (tweet.likesCount || 0) - 1
      if (tweet.likesCount < 0) tweet.likesCount = 0
      await tweet.save()
      return response.json({ liked: false })
    } else {
      await Like.create({
        userId: Number(user.id),
        tweetId,
      })
      tweet.likesCount = (tweet.likesCount || 0) + 1
      await tweet.save()
      return response.json({ liked: true })
    }
  }
}
