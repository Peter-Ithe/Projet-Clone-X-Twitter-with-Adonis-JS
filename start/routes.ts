import AuthController from '#controllers/auth_controller'
import TweetsController from '#controllers/tweets_controller'
import LikesController from '#controllers/likes_controller'
import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'
import SocialController from '#controllers/socials_controller'
import ProfilController from '#controllers/profils_controller'

router.on('/').render('pages/landing').as('landing')
router.get('/home', [TweetsController, 'home']).as('home').use([middleware.auth(), middleware.emailVerified(), middleware.suggestions()])

// Groupe Tweets
router
  .group(() => {
    // Créer un tweet
    router.post('/tweets', [TweetsController, 'store']).as('tweets.store')

    // Like / Unlike un tweet
    router.post('/tweets/:id/like', [LikesController, 'toggle']).as('tweets.like')

    // Retweeter
    router.post('/tweets/:id/retweet', [TweetsController, 'retweet']).as('tweets.retweet')
  })
  .use([middleware.auth(), middleware.emailVerified(), middleware.suggestions()])

// start/routes.ts
router.get('/u/', [ProfilController, 'show']).as('profile.show').use([middleware.auth(), middleware.suggestions()])
router.get('/u/edit', [ProfilController, 'edit']).as('profile.edit').use([middleware.auth(), middleware.suggestions()])
router.post('/u/update', [ProfilController, 'update']).as('profile.update').use(middleware.auth())
router.get('/u/:username', [ProfilController, 'showUser']).as('users.show').use([middleware.auth(), middleware.emailVerified(), middleware.suggestions()])


// Formulaire d'incription et de connexion
router.get('/register', [AuthController, 'register']).as('auth.register')
router.get('/login', [AuthController, 'login']).as('auth.login')

// Formulaire pour renvoyer l'email
router.get('/resend', [AuthController, 'showResend']).as('auth.resend.form')

// Création et connexion à un compte
router.post('/register', [AuthController, 'store']).as('auth.store')
router.post('/login', [AuthController, 'handleLogin']).as('handle.login')

// Renvoi de l'email de vérification
router.post('/resend', [AuthController, 'resend']).as('auth.resend.email')

router.get('/verify/:token', [AuthController, 'verifyEmail']).as('auth.verify')

// Groupe social : follow / unfollow / block / lists
router
  .group(() => {
    // follow / unfollow
    router.post('/:username/follow', [SocialController, 'follow']).as('users.follow')
    router.post('/:username/unfollow', [SocialController, 'unfollow']).as('users.unfollow')

    // block / unblock
    router.post('/:username/block', [SocialController, 'block'])
    router.post('/:username/unblock', [SocialController, 'unblock'])

    // approuver / refuser une demande de follow (pour comptes privés)
    router.post('/:username/approve', [SocialController, 'approve'])
    router.post('/:username/deny', [SocialController, 'deny'])

    // listes followers / following
    router.get('/:username/followers', [SocialController, 'followersList'])
    router.get('/:username/following', [SocialController, 'followingList'])
  })
  .prefix('/u')
  .use([middleware.auth(), middleware.emailVerified()])

// demandes en attente pour MOI
router.get('/me/requests', [SocialController, 'pendingRequests']).use([middleware.auth(), middleware.emailVerified()])

// déconnexion du compte
router.post('/logout', [AuthController, 'logout']).as('auth.logout').use(middleware.auth())