/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import AuthController from '#controllers/auth_controller'
import router from '@adonisjs/core/services/router'

router.on('/').render('pages/landing').as('landing')

router.get('/register', [AuthController, 'register']).as('auth.register')
router.post('/register', [AuthController, 'store']).as('auth.store')
router.get('/login', [AuthController, 'login']).as('auth.login')
router.post('/login', [AuthController, 'handleLogin'])