import { HttpContext } from '@adonisjs/core/http'
import Tweet from '#models/tweet'
import { updateProfileValidator } from '#validators/auth'
import { randomUUID } from 'crypto'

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
}
