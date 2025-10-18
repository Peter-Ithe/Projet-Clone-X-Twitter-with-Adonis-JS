import User from '#models/user'
import { registerUserValidator } from '#validators/auth'
import { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { randomUUID } from 'crypto'
import { writeFile } from 'fs/promises'
import { toPng } from 'jdenticon'

export default class AuthController {

    async register({view} : HttpContext){
        return view.render('pages/auth/register')
    }

    async store({request, session, response} : HttpContext){
        const {username, email, password, avatar_url, is_private} = await request.validateUsing(registerUserValidator)
        if(!avatar_url){
            const png = toPng(username, 100)
            await writeFile(`public/users/${username}.png`, png)
        } else {
            await avatar_url.move(app.makePath("public/users"), { name: `${randomUUID()}.${avatar_url.extname}` })
        }
        const filePath = `users/${avatar_url?.fileName  || username + ".png"}`
        await User.create({username, email, password, avatarUrl: filePath, isPrivate: is_private})
        session.flash("success", "Inscription réussi !!!")
        return response.redirect().toRoute('auth.login')
    }

    async login({view} : HttpContext){
        return view.render('pages/auth/login')
    }
}