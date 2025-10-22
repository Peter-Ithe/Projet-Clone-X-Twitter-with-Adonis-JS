import type { HttpContext } from '@adonisjs/core/http'

export default class TweetsController {
    async home({ view } : HttpContext){
        return view.render('pages/tweet/home')
    }
}