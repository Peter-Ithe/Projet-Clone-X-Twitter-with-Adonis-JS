import { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import User from '#models/user'
import Follow from '#models/follow'
import Block from '#models/block'
import { updateProfileValidator } from '#validators/auth'
import { randomUUID } from 'crypto'
import { Exception } from '@adonisjs/core/exceptions'

export default class ProfileController {

    public async show({ view, auth }: HttpContext) {
        const user = auth.user!

        if (!user) {
            return view.render('pages/tweet/profil', {
                user: null,
                tweets: [],
            })
        }

        const tweets = await Tweet.query()
            .where('user_id', Number(user.id))
            .preload('user')
            .orderBy('created_at', 'desc')
        return view.render('pages/tweet/profil', { user, tweets })
    }
    // Formulaire d'édition
    public async edit({ auth, view }: HttpContext) {
        const user = auth.user!
        return view.render('pages/tweet/edit', { user })
    }

    // Mise à jour du profil
    public async update({ auth, request, response, session }: HttpContext) {
        const user = auth.user!
        const data = await request.validateUsing(updateProfileValidator)

        user.username = data.username
        user.bio = data.bio ?? user.bio

        if (data.avatar_url) {
            const fileName = `${randomUUID()}.${data.avatar_url.extname}`

            await data.avatar_url.move('public/users', { name: fileName, overwrite: true })

            user.avatarUrl = `users/${fileName}`
        }

        await user.save()

        session.flash('success', 'Profil mis à jour ✅')
        return response.redirect().back()
    }
    
    public async showUser({ params, auth, view }: HttpContext) {
        const me = auth.user!
        const target = await User.findBy('username', params.username)
        if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

        const isSelf = me.id === target.id

        // Vérifier blocages dans un sens ou l’autre
        const blocked = await Block.query()
            .where(q => q.where('blockerId', Number(me.id)).andWhere('blockedId', Number(target.id)))
            .orWhere(q => q.where('blockerId', Number(target.id)).andWhere('blockedId', Number(me.id)))
            .first()

        // Relation de follow (me -> target)
        const rel = await Follow.query()
            .where('followerId', Number(me.id))
            .andWhere('followingId', Number(target.id))
            .first()

        const relationStatus = rel?.status ?? null // 'approved' | 'pending' | 'denied' | null

        const canViewTweets =
            isSelf ||
            !target.isPrivate ||
            relationStatus === 'approved'

        const tweets = canViewTweets
            ? await Tweet.query().where('user_id', Number(target.id)).preload('user').orderBy('created_at', 'desc')
            : []

        return view.render('pages/tweet/user_profile', {
            me,
            target,
            tweets,
            isSelf,
            blocked: Boolean(blocked),
            relationStatus, // pour afficher le bon bouton
        })
    }
}
