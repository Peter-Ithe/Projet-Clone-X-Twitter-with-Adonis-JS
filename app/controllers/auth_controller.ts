import User from '#models/user'
import { loginValidator, registerValidator } from '#validators/auth'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import EmailVerification from '#models/email_verification'
import { DateTime } from 'luxon'
import EmailVerificationService from '#services/email_verification_service'
import { randomUUID } from 'crypto'
import { writeFile } from 'fs/promises'
import { toPng } from 'jdenticon'

export default class AuthController {

    async register({ view }: HttpContext) {
        return view.render('pages/auth/register')
    }

    async login({ view }: HttpContext) {
        return view.render('pages/auth/login')
    }

    async store({ request, session, response }: HttpContext) {
        try {
            console.log('✅ Requête reçue avec :', request.all())
            const { username, email, password, avatar_url, is_private } = await request.validateUsing(registerValidator)
            if (!avatar_url) {
                const png = toPng(username, 100)
                await writeFile(`public/users/${username}.png`, png)
            } else {
                await avatar_url.move(app.makePath("public/users"), { name: `${randomUUID()}.${avatar_url.extname}` })
            }
            const filePath = `users/${avatar_url?.fileName || username + ".png"}`
            const user = await User.create({ username, email, password, avatarUrl: filePath, isPrivate: is_private })

            await EmailVerificationService.createAndSend(user)
            
            session.flash("success", "Inscription réussie, Vérifiez votre email pour activer votre compte.")
            
            return response.redirect().toRoute('auth.login')
        } catch (error: any) {
            if (error.code === 'E_VALIDATION_ERROR') {
                console.log('Erreur de par identifiants')
                session.flash('error', 'Identifiants existants')
            } else {
                console.log('Erreur de connexion')
                session.flash('error', 'Erreur de connexion')
            }
            return response.redirect().back()
        }
    }

    async verifyEmail({ params, response, session }: HttpContext) {
        const rec = await EmailVerification.query()
            .where('token', params.token)
            .andWhereNull('usedAt')
            .first()

        if (!rec) {
            session.flash('error', 'Lien invalide ou déjà utilisé.')
            return response.redirect().toRoute('auth.login')
        }

        if (rec.expiresAt < DateTime.now()) {
            session.flash('error', 'Lien expiré. Demandez un nouvel email de vérification.')
            return response.redirect().toRoute('auth.resend.form')
        }

        const user = await rec.related('user').query().firstOrFail()
        user.emailVerifiedAt = DateTime.now()
        await user.save()

        rec.usedAt = DateTime.now()
        await rec.save()

        session.flash('success', 'Email vérifié ! Vous pouvez maintenant vous connecter.')
        return response.redirect().toRoute('auth.login')
    }

    async showResend({ view }: HttpContext) {
        return view.render('pages/auth/resend_email_verification')
    }

    async resend({ request, response, session }: HttpContext) {
        const email = request.input('email')
        const user = await User.findBy('email', email)

        if (!user) {
            session.flash('error', 'Aucun compte avec cet email.')
            return response.redirect().back()
        }
        if (user.emailVerifiedAt) {
            session.flash('info', 'Email déjà vérifié. Connectez-vous.')
            return response.redirect().toRoute('auth.login')
        }

        // Invalider anciens tokens
        await EmailVerification.query().where('user_id', Number(user.id)).whereNull('usedAt').update({ usedAt: DateTime.now() })

        await EmailVerificationService.createAndSend(user)

        session.flash('success', 'Email de vérification renvoyé.')
        return response.redirect().toRoute('auth.login')
    }

    async handleLogin({ request, auth, session, response }: HttpContext) {
        try {
            const { email, password } = await request.validateUsing(loginValidator)
            const user = await User.verifyCredentials(email, password)

            if (!user.emailVerifiedAt) {
                session.flash('error', 'Veuillez vérifier votre email avant de vous connecter.')
                return response.redirect().toRoute('auth.resend.form')
            }
            await auth.use("web").login(user)
            user.lastLoginAt = DateTime.now()
            await user.save()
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

    async logout({ auth, response }: HttpContext) {
        await auth.use('web').logout()
        return response.redirect().toRoute('auth.login')
    }
}