/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import AuthController from '#controllers/auth_controller'
import TweetsController from '#controllers/tweets_controller'
import LikesController from '#controllers/likes_controller'
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

router.on('/').render('pages/landing').as('landing')
router.get('/home', [TweetsController, 'home']).as('home').use(middleware.auth())
router.post('/tweets', [TweetsController, 'store']).as('tweet.store').use(middleware.auth())
router.post('/tweets/:id/like', [LikesController, 'toggle']).as('tweets.like').use(middleware.auth())
router.post('/tweets/:id/retweet', [TweetsController, 'retweet']).as('tweets.retweet').use(middleware.auth())

router.get('/register', [AuthController, 'register']).as('auth.register')
router.post('/register', [AuthController, 'store']).as('auth.store')
router.get('/login', [AuthController, 'login']).as('auth.login')
router.post('/login', [AuthController, 'handleLogin']).as('handle.login')
router.get('/resend', [AuthController, 'showResend']).as('auth.resend.form')
router.post('/resend', [AuthController, 'resend']).as('auth.resend.email')

router.get('/verify/:token', [AuthController, 'verifyEmail']).as('auth.verify')

router.post('/logout', [AuthController, 'logout']).as('auth.logout').use(middleware.auth())