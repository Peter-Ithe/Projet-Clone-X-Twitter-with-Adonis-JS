// app/controllers/social_controller.ts
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'
import Follow from '#models/follow'
import FollowService from '#services/follow_service'
import { Exception } from '@adonisjs/core/exceptions'

export default class SocialController {
  // follow / demande de follow
  async follow({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.requestFollow(me, target)

    if (target.isPrivate) {
      session.flash('info', 'Demande envoyée. En attente d’approbation.')
    } else {
      session.flash('success', `Vous suivez maintenant @${target.username}`)
    }

    return response.redirect().back()
  }

  // unfollow
  async unfollow({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.unfollow(me, target)
    session.flash('info', `Vous ne suivez plus @${target.username}`)
    return response.redirect().back()
  }

  // block
  async block({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.block(me, target)

    session.flash('info', `@${target.username} a été bloqué.`)
    return response.redirect().back()
  }

  // unblock
  async unblock({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.unblock(me, target)

    session.flash('info', `@${target.username} a été débloqué.`)
    return response.redirect().back()
  }

  // approve follow request (pour les comptes privés)
  async approve({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const followerUser = await User.findBy('username', params.username)
    if (!followerUser) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.approveRequest(me, followerUser)
    session.flash('success', `Vous avez approuvé @${followerUser.username}`)
    return response.redirect().back()
  }

  // deny follow request
  async deny({ params, auth, response, session }: HttpContext) {
    const me = auth.user!
    const followerUser = await User.findBy('username', params.username)
    if (!followerUser) throw new Exception('Utilisateur introuvable', { status: 404 })

    await FollowService.denyRequest(me, followerUser)
    session.flash('info', `Vous avez refusé @${followerUser.username}`)
    return response.redirect().back()
  }

  // liste des followers approuvés
  async followersList({ params, view }: HttpContext) {
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    const followers = await Follow.query()
      .where('followingId', Number(target.id))
      .andWhere('status', 'approved')
      .preload('follower') // -> user qui suit

    return view.render('social/followers', { target, followers })
  }

  // liste des gens que l'utilisateur suit
  async followingList({ params, view }: HttpContext) {
    const target = await User.findBy('username', params.username)
    if (!target) throw new Exception('Utilisateur introuvable', { status: 404 })

    const following = await Follow.query()
      .where('followerId', Number(target.id))
      .andWhere('status', 'approved')
      .preload('following') // -> user suivi

    return view.render('social/following', { target, following })
  }

  // demandes en attente (uniquement si tu regardes TON profil privé)
  async pendingRequests({ auth, view }: HttpContext) {
    const me = auth.user!
    if (!me.isPrivate) {
      // Si tu veux, tu peux juste retourner une liste vide
    }

    const pending = await Follow.query()
      .where('followingId', Number(me.id))
      .andWhere('status', 'pending')
      .preload('follower') // les gens qui t'ont demandé

    return view.render('social/requests', { pending })
  }
}
