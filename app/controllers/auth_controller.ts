import { HttpContext } from '@adonisjs/core/http'

export default class AuthController {

    async register({view} : HttpContext){
        return view.render('pages/auth/register')
    }
    async login({view} : HttpContext){
        return view.render('pages/auth/login')
    }
}