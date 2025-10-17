import { HttpContext } from '@adonisjs/core/http'

export default class AuthController {

    async register({view} : HttpContext){
        return view.render('pages/auth/register')
    }
    async store({request} : HttpContext){
        return request.file('avatar_url')
    }
    async login({view} : HttpContext){
        return view.render('pages/auth/login')
    }
}