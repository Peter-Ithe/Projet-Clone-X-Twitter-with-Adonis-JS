// app/services/follow_service.ts
import Follow from '#models/follow'
import Block from '#models/block'
import User from '#models/user'
import { Exception } from '@adonisjs/core/exceptions'

export default class FollowService {
  /**
   * currentUser veut suivre targetUser
   */
  static async requestFollow(currentUser: User, targetUser: User) {
    if (currentUser.id === targetUser.id) {
      throw new Exception("Tu ne peux pas te suivre toi-même", { status: 400 })
    }

    // Vérifier s'il y a un blocage dans un sens ou l'autre
    const isBlocked = await Block.query()
      .where((q) => {
        q.where('blockerId', Number(currentUser.id)).where('blockedId', Number(targetUser.id))
      })
      .orWhere((q) => {
        q.where('blockerId', Number(targetUser.id)).where('blockedId', Number(currentUser.id))
      })
      .first()

    if (isBlocked) {
      throw new Exception("Action impossible (blocage actif)", { status: 403 })
    }

    // Déterminer le status
    const status: 'pending' | 'approved' = targetUser.isPrivate ? 'pending' : 'approved'

    // Upsert-like :
    const follow = await Follow.updateOrCreate(
      {
        followerId: Number(currentUser.id),
        followingId: Number(targetUser.id),
      },
      {
        status,
      }
    )

    return follow
  }

  /**
   * currentUser se désabonne de targetUser
   */
  static async unfollow(currentUser: User, targetUser: User) {
    await Follow.query()
      .where('followerId', Number(currentUser.id))
      .andWhere('followingId', Number(targetUser.id))
      .delete()
  }

  /**
   * targetUser accepte la demande de followerUser
   * (seulement si targetUser est privé)
   */
  static async approveRequest(targetUser: User, followerUser: User) {
    const rel = await Follow.query()
      .where('followerId', Number(followerUser.id))
      .andWhere('followingId', Number(targetUser.id))
      .first()

    if (!rel) throw new Exception('Demande introuvable', { status: 404 })
    if (rel.status !== 'pending') throw new Exception('Rien à approuver', { status: 400 })

    // Vérifier encore le blocage
    const isBlocked = await Block.query()
      .where('blockerId', Number(targetUser.id))
      .andWhere('blockedId', Number(followerUser.id))
      .first()
    if (isBlocked) {
      throw new Exception("Cet utilisateur est bloqué", { status: 403 })
    }

    rel.status = 'approved'
    await rel.save()
  }

  /**
   * targetUser refuse la demande
   */
  static async denyRequest(targetUser: User, followerUser: User) {
    const rel = await Follow.query()
      .where('followerId', Number(followerUser.id))
      .andWhere('followingId', Number(targetUser.id))
      .first()

    if (!rel) throw new Exception('Demande introuvable', { status: 404 })
    if (rel.status !== 'pending') throw new Exception('Rien à refuser', { status: 400 })

    rel.status = 'denied'
    await rel.save()
  }

  /**
   * currentUser bloque targetUser
   * Effets:
   *  - ajoute une ligne dans blocks
   *  - supprime les follows dans les 2 sens
   */
  static async block(currentUser: User, targetUser: User) {
    if (currentUser.id === targetUser.id) {
      throw new Exception("Tu ne peux pas te bloquer toi-même", { status: 400 })
    }

    await Block.updateOrCreate(
      { blockerId: Number(currentUser.id), blockedId: Number(targetUser.id) },
      {}
    )

    // enlever toute relation follow dans les deux sens
    await Follow.query()
      .where('followerId', Number(currentUser.id))
      .andWhere('followingId', Number(targetUser.id))
      .delete()

    await Follow.query()
      .where('followerId', Number(targetUser.id))
      .andWhere('followingId', Number(currentUser.id))
      .delete()
  }

  /**
   * currentUser débloque targetUser
   */
  static async unblock(currentUser: User, targetUser: User) {
    await Block.query()
      .where('blockerId', Number(currentUser.id))
      .andWhere('blockedId', Number(targetUser.id))
      .delete()
  }
}
