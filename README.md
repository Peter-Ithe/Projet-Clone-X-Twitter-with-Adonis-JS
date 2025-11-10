# 2025-dev-midi-projet-clone-x-with-adonis-Peter-Ithe

# 🐦 Clone X — Projet Full-Stack (AdonisJS 6 + Edge + PostgreSQL)

## 🚀 Description
Clone X est une application web inspirée de Twitter/X, développée avec **AdonisJS 6**, le moteur de templates **Edge**, et **PostgreSQL** comme base de données.  
Elle permet la gestion complète d’un réseau social miniature : comptes utilisateurs, authentification sécurisée, tweets, likes, follows, hashtags et intégration d’une IA (Grok).

---

## ⚙️ Installation et Lancement

### 🔧 Prérequis
- Node.js >= 20  
- PostgreSQL >= 14  
- npm 
- Git  

### 📦 Étapes d’installation

1. **Cloner le dépôt**
   ```bash
   git clone https://github.com/kadea-academy-learners/2025-dev-midi-projet-clone-x-with-adonis-Peter-Ithe.git
   cd clone-x
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Créer et configurer l’environnement**
   Copie le fichier `.env.example` vers `.env` :
   ```bash
   cp .env.example .env
   ```

   Mets à jour les variables suivantes :
   ```env
   APP_KEY=   # génère avec : node ace generate:key
   DB_CONNECTION=pg
   PG_HOST=localhost
   PG_PORT=5432
   PG_USER=postgres
   PG_PASSWORD=ton_mot_de_passe
   PG_DB_NAME=clone_x
   ```

4. **Créer la base de données**
   ```bash
   node ace migration:run
   ```

5. **Lancer le serveur**
   ```bash
   node ace serve --watch
   ```

   ➤ L’application sera disponible sur [http://localhost:3333](http://localhost:3333)

---

## 💡 Fonctionnalités principales

### 🧍 Comptes utilisateurs
- Inscription, connexion, déconnexion  
- Vérification par e-mail  
- Réinitialisation et changement de mot de passe  
- Profil (avatar, bio, confidentialité)

### 🐤 Tweets
- Création, modification, suppression  
- Ajout d’images/médias  
- Réponses, likes, retweets  
- Timeline des comptes suivis  


## ⚙️ Fonctionnalités avancées

### 🧩 Suivi et relations
- **Follow / Unfollow**  
- **Comptes privés :** demandes de follow (pending / approved / denied)  
- **Blocages :** bloquer ou débloquer un utilisateur  
- **Listes de followers / following / demandes en attente**


## 🧱 Structure du projet

```
.
├── app/
│   ├── controllers/
│   │   ├── auth_controller.ts
│   │   ├── tweets_controller.ts
│   │   └── social_controller.ts
│   ├── models/
│   │   ├── user.ts
│   │   ├── tweet.ts
│   │   ├── follow.ts
│   │   └── block.ts
│   ├── services/
│   │   ├── email_verification_service.ts
│   │   └── follow_service.ts
│   └── validators/
│       ├── auth.ts
│       └── tweet.ts
│
├── database/
│   ├── migrations/
│
├── resources/views/
│   ├── layouts/
│   ├── pages/
│   └── components/
│
├── public/
│   └── users/
│
└── start/
    ├── routes.ts
    └── kernel.ts
```

---

## 🧰 Commandes utiles

| Action | Commande |
|--------|-----------|
| Démarrer le serveur | `node ace serve --watch` |
| Lancer les migrations | `node ace migration:run` |
| Revenir en arrière | `node ace migration:rollback` |
| Générer une clé app | `node ace generate:key` |
| Nettoyer la DB | `node ace migration:reset` |

---

## 👥 Auteurs
- **Peter Ithe** – Développeur full-stack junior  
- Projet réalisé dans le cadre du module *Développement Web Full-Stack avec AdonisJS 6*.

---

## 📜 Licence
Projet de formation – utilisation libre à des fins pédagogiques.

