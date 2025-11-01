import { posterTweetValidator } from '#validators/tweet'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { randomUUID } from 'crypto'
import Tweet from '#models/tweet'

export default class TweetsController {
    async home({ view, auth }: HttpContext) {
        const user = auth.user
        const tweets = await Tweet
            .query()
            .orderBy('created_at', 'desc')
            .select('id', 'user_id', 'body', 'mediaUrl', 'likesCount')
            .preload('user', (u) => u.select('username', 'avatarUrl', 'email'))

        return view.render('pages/tweet/home', { user, tweets })
    }
    async create({ view }: HttpContext) {
        return view.render('pages/tweet/create_tweet')
    }
    async store({ request, auth, response, session }: HttpContext) {
        try {
            const { body, media_url } = await request.validateUsing(posterTweetValidator)
            let filePath: string | null = null
            if (media_url) {
                await media_url.move(app.makePath("public/posts"), { name: `${randomUUID()}.${media_url.extname}` })
                filePath = `posts/${media_url?.fileName}`
            }
            await Tweet.create({ body, mediaUrl: filePath, userId: Number(auth.user!.id) })
            session.flash('success', 'Votre tweet a été posté !')
            return response.redirect().toRoute('home')
        } catch (error: any) {
            console.error('Erreur création tweet:', error)
            session.flash('error', 'Un problème est survenu')
            return response.redirect().back()

        }

    }

    async retweet({ params, auth, response }: HttpContext) {
        const user = auth.user!
        const originalTweet = await Tweet.find(params.id)

        if (!originalTweet) {
            return response.status(404).json({ error: 'Tweet introuvable' })
        }

        // Vérifie si l'utilisateur a déjà retweeté ce tweet
        const existingRetweet = await Tweet.query()
            .where('user_id', Number(user.id))
            .andWhere('parent_id', originalTweet.id)
            .first()

        if (existingRetweet) {
            // Déjà retweeté → suppression
            await existingRetweet.delete()
            originalTweet.retweetsCount = (originalTweet.retweetsCount || 0) - 1
            await originalTweet.save()

            return response.json({
                retweeted: false,
                retweetsCount: originalTweet.retweetsCount, // ✅ bien nommé
            })
        }

        // Sinon → création du retweet
        await Tweet.create({
            userId: Number(user.id),
            parentId: originalTweet.id,
            body: originalTweet.body,
            mediaUrl: originalTweet.mediaUrl,
        })

        originalTweet.retweetsCount = (originalTweet.retweetsCount || 0) + 1
        await originalTweet.save()

        return response.json({
            retweeted: true,
            retweetsCount: originalTweet.retweetsCount, // ✅ le nom exact
        })
    }


}