import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { randomUUID } from 'crypto'
import { writeFile } from 'fs/promises'
import { toPng } from 'jdenticon'

export default class AuthController {

    async register({ view }: HttpContext) {
        return view.render('pages/auth/register')
    }

    async store({ request, session, response, auth }: HttpContext) {
        const { username, email, password, avatar_url, is_private } = await request.validateUsing(registerValidator)
        if (!avatar_url) {
            const png = toPng(username, 100)
            await writeFile(`public/users/${username}.png`, png)
        } else {
            await avatar_url.move(app.makePath("public/users"), { name: `${randomUUID()}.${avatar_url.extname}` })
        }
        const filePath = `users/${avatar_url?.fileName || username + ".png"}`
        const user = await User.create({ username, email, password, avatarUrl: filePath, isPrivate: is_private })
        await auth.use('web').login(user)
        session.flash("success", "Inscription réussi !!!")
        return response.redirect().toRoute('home')
    }

    async login({ view }: HttpContext) {
        return view.render('pages/auth/login')
    }
    async handleLogin({ request, auth, session, response }: HttpContext) {
        try {
            const { email, password } = await request.validateUsing(loginValidator)
            const user = await User.verifyCredentials(email, password)
            await auth.use("web").login(user)
            session.flash("success", "Connexion réussi !!!")
            return response.redirect().toRoute('home')
        } catch (error: any) {
            if (error.code === 'E_INVALID_AUTH_UID' || error.code === 'E_INVALID_AUTH_PASSWORD') {
                session.flash('error', 'Erreur de connexion')
            } else {
                session.flash('error', 'Identifiants invalides')
            }
            return response.redirect().back()
        }
    }
}