// app/services/email_verification_service.ts
import { DateTime } from 'luxon'
import { randomUUID } from 'node:crypto'
import EmailVerification from '#models/email_verification'
import router from '@adonisjs/core/services/router'
import mail from '@adonisjs/mail/services/main'
import User from '#models/user'

export default class EmailVerificationService {
  static async createAndSend(user: User) {
    const token = randomUUID()
    const record = await EmailVerification.create({
      userId: Number(user.id),
      token,
      expiresAt: DateTime.now().plus({ minutes: 60 }),
    })

    const url = router.makeUrl('auth.verify', { token: record.token }, { qs: {}, prefixUrl: process.env.APP_URL })

    await mail.send((message) => {
      message
        .to(user.email)
        .subject('Vérifiez votre adresse email')
        .htmlView('pages/auth/verify_email', {
          username: user.username,
          url,
        })
    })
  }
}
