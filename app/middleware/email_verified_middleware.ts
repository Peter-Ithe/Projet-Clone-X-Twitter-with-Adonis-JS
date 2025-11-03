import type { HttpContext } from '@adonisjs/core/http'

export default class EmailVerifiedMiddleware {
  async handle({ auth, session, response }: HttpContext, next: () => Promise<void>) {
    // Vérifie si l'utilisateur est connecté
    const user = await auth.use('web').check()
    if (!user) {
      session.flash('error', 'Veuillez vous connecter pour accéder à cette page.')
      return response.redirect().toRoute('auth.login')
    }

    // Vérifie si l'email est vérifié
    if (!auth.user?.emailVerifiedAt) {
      session.flash('error', 'Veuillez vérifier votre adresse email avant d’accéder à cette page.')
      return response.redirect().toRoute('auth.resend.form')
    }

    // Continue l’exécution
    await next()
  }
}