# Djorsit / CleanCI — Backend API

Backend **NestJS + MongoDB** multi-tenant pour la marketplace de services de
nettoyage en Côte d'Ivoire (application mobile **Djorsit / CleanCI**).

Il gère les clients, les professionnels (intervenants), le catalogue de
services, les réservations, la négociation de devis, le suivi d'intervention en
temps réel, la facturation, les paiements (Wave, Orange Money, carte…), les
notifications et le parrainage.

---

## Sommaire

- [Architecture multi-tenant](#architecture-multi-tenant)
- [Répartition des collections](#répartition-des-collections)
- [Pile technique](#pile-technique)
- [Sécurité](#sécurité)
- [Prise en main](#prise-en-main)
- [Variables d'environnement](#variables-denvironnement)
- [Scripts npm](#scripts-npm)
- [Structure du projet](#structure-du-projet)
- [Aperçu des endpoints](#aperçu-des-endpoints)

---

## Architecture multi-tenant

Le principe demandé : **une base globale** + **une base de données privée par
utilisateur** (tenant).

```
Cluster MongoDB Atlas (un seul client, un seul pool de connexions)
│
├── djorsit_global               ← COLLECTIONS COMMUNES (partagées)
│     ├── users                  (tous les comptes : client / pro / admin)
│     ├── service_categories
│     └── services
│
├── djt_<userId_A>               ← BASE PRIVÉE de l'utilisateur A (tenant)
│     ├── bookings, quotes, interventions, invoices, payments,
│     ├── payment_methods, notifications, referrals, diagnostics,
│     └── addresses, reviews
│
├── djt_<userId_B>               ← BASE PRIVÉE de l'utilisateur B
│     └── ...
```

- À l'inscription, le compte est créé dans la collection **globale** `users`.
- **L'`_id` de chaque utilisateur sert d'identifiant de tenant** : ses données
  personnelles vivent dans la base `djt_<userId>`.
- Techniquement, on utilise `connection.useDb(name, { useCache: true })` de
  Mongoose : **une seule connexion physique** au cluster est ouverte, et les
  bases par tenant sont dérivées à la volée (même pool de sockets → performant,
  aucune reconnexion par requête). Voir `src/database/tenant/tenant.service.ts`.

> ℹ️ Un nom de base MongoDB fait au maximum **38 caractères**. L'identifiant
> utilisateur en fait 24, d'où le préfixe court `djt_` (configurable via
> `TENANT_DB_PREFIX`).

---

## Répartition des collections

| Collection            | Portée      | Description                                        |
| --------------------- | ----------- | -------------------------------------------------- |
| `users`               | **Globale** | Comptes, rôles, code de parrainage, profil pro     |
| `service_categories`  | **Globale** | Catégories (Lavage Auto, Maison, Bureau, Vitres…)  |
| `services`            | **Globale** | Catalogue des prestations et tarifs (F CFA)        |
| `addresses`           | Tenant      | Adresses de l'utilisateur                          |
| `bookings`            | Tenant      | Réservations                                       |
| `quotes`              | Tenant      | Devis & négociations                               |
| `interventions`       | Tenant      | Suivi d'intervention (statut, progression, géoloc) |
| `invoices`            | Tenant      | Factures                                           |
| `payments`            | Tenant      | Transactions de paiement                           |
| `payment_methods`     | Tenant      | Moyens de paiement enregistrés                     |
| `notifications`       | Tenant      | Notifications                                      |
| `referrals`           | Tenant      | Filleuls parrainés                                 |
| `diagnostics`         | Tenant      | Diagnostics photo de tache                         |
| `reviews`             | Tenant      | Avis / notes                                       |

---

## Pile technique

- **NestJS 10** (architecture modulaire)
- **MongoDB / Mongoose 8** (multi-tenant `useDb`)
- **JWT** (access + refresh) via `@nestjs/passport` / `passport-jwt`
- **bcrypt** (hachage des mots de passe)
- **class-validator / class-transformer** (validation stricte des DTO)
- **@nestjs/throttler** (rate limiting)
- **helmet** + **compression** + **CORS**
- **Swagger** (documentation interactive)
- **SWC** (compilation rapide et peu gourmande en mémoire)

---

## Sécurité

- Authentification **JWT** avec **rotation du refresh token** (hash stocké côté
  serveur, révocable à la déconnexion / au changement de mot de passe).
- Guard **JWT global** : toutes les routes sont protégées par défaut, sauf
  celles annotées `@Public()`.
- Guard **rôles** (`@Roles(Role.ADMIN | PRO | CLIENT)`).
- **Isolation des données** par tenant : chaque requête ne touche que la base de
  l'utilisateur authentifié (l'`id` du token = identifiant de tenant).
- **Validation stricte** des entrées (`whitelist`, `forbidNonWhitelisted`).
- **Rate limiting** global + limites renforcées sur `register` / `login`.
- En-têtes de sécurité **helmet**, **CORS** configurable, **compression**.
- Secrets et mots de passe **jamais** exposés (transform Mongoose `toJSON`).
- Filtre d'exceptions global normalisant erreurs HTTP / Mongoose / Mongo.

---

## Prise en main

### Prérequis

- Node.js >= 20
- Un cluster MongoDB (Atlas ou local)

### Installation

```bash
cd djorsit-backend
npm install
cp .env.example .env   # puis renseigner les valeurs (MONGODB_URI, secrets JWT…)
```

### Amorcer les données communes (catégories, services, admin)

```bash
npm run seed
```

Crée un compte administrateur par défaut : **+2250000000000 / Admin@2026**
(à modifier / supprimer en production).

### Démarrer

```bash
npm run start:dev      # développement (watch)
npm run build && npm run start:prod   # production
```

- API : `http://localhost:3000/api/v1`
- Documentation Swagger : `http://localhost:3000/api/docs`
- Santé : `GET http://localhost:3000/api/v1/health`

---

## Variables d'environnement

Voir [`.env.example`](./.env.example). Principales variables :

| Variable             | Description                                        |
| -------------------- | -------------------------------------------------- |
| `MONGODB_URI`        | Chaîne de connexion MongoDB (sans nom de base)     |
| `GLOBAL_DB_NAME`     | Nom de la base globale (`djorsit_global`)          |
| `TENANT_DB_PREFIX`   | Préfixe des bases tenant (`djt_`, ≤ 14 caractères) |
| `JWT_ACCESS_SECRET`  | Secret de signature des access tokens              |
| `JWT_REFRESH_SECRET` | Secret de signature des refresh tokens             |
| `BCRYPT_SALT_ROUNDS` | Coût du hachage bcrypt                             |
| `THROTTLE_TTL/LIMIT` | Fenêtre et limite du rate limiting                 |

---

## Scripts npm

| Script              | Rôle                                       |
| ------------------- | ------------------------------------------ |
| `npm run start:dev` | Démarrage en mode watch                    |
| `npm run build`     | Compilation (SWC) vers `dist/`             |
| `npm run start:prod`| Exécution du build                         |
| `npm run seed`      | Amorçage des collections globales          |
| `npm run lint`      | Analyse ESLint                             |
| `npm run format`    | Formatage Prettier                         |

> La compilation utilise **SWC** (`nest-cli.json` → `builder: "swc"`) car la
> vérification de types `tsc` sur l'ensemble des modèles Mongoose est très
> gourmande en mémoire. Le typage reste assuré par l'éditeur / l'IDE.

---

## Structure du projet

```
src/
├── main.ts                       # bootstrap (helmet, cors, swagger, versioning)
├── app.module.ts                 # module racine + guards/filtres/interceptors globaux
├── config/                       # configuration typée + validation Joi de l'env
├── common/                       # décorateurs, guards, filtres, interceptors, pipes, enums, dto
├── database/
│   ├── database.module.ts        # connexion globale Mongoose
│   └── tenant/                   # gestionnaire de connexions multi-tenant
└── modules/
    ├── auth/                     # inscription, connexion, refresh, mot de passe
    ├── users/                    # comptes (global)
    ├── catalog/                  # catégories + services (global)
    ├── addresses/                # (tenant)
    ├── bookings/                 # réservations (tenant)
    ├── quotes/                   # devis & négociation (tenant)
    ├── interventions/            # suivi temps réel (tenant)
    ├── invoices/                 # factures (tenant)
    ├── payments/                 # paiements + moyens de paiement (tenant)
    ├── notifications/            # (tenant)
    ├── referrals/                # parrainage (tenant)
    ├── diagnostics/              # diagnostic photo (tenant)
    ├── reviews/                  # avis (tenant)
    └── health/                   # état du service
```

---

## Aperçu des endpoints

Toutes les routes sont préfixées par `/api/v1`.

### Authentification (`/auth`) — public
- `POST /auth/register` — inscription (nom, téléphone, mot de passe, code de parrainage optionnel)
- `POST /auth/login` — connexion
- `POST /auth/refresh` — rafraîchir les jetons
- `POST /auth/logout` — déconnexion
- `POST /auth/change-password` — changer de mot de passe

### Utilisateur (`/users`)
- `GET /users/me` · `PATCH /users/me` · `PATCH /users/me/pro-profile`

### Catalogue (`/catalog`)
- `GET /catalog/categories` · `GET /catalog/services` · `GET /catalog/services/:id` (public)
- CRUD catégories/services réservé à l'**admin**

### Données du tenant (utilisateur authentifié)
- `/addresses` — CRUD adresses
- `/bookings` — réservations (+ `/:id/status`, `/:id/cancel`, `/stats`)
- `/quotes` — devis (+ `/:id/negotiate`, `/:id/accept`, `/:id/reject`)
- `/interventions` — suivi (+ `/:id/status`, `/:id/location`)
- `/invoices` — factures (+ `/summary`)
- `/payments` — paiements (+ `/methods`, `/:id/confirm`, `/:id/fail`)
- `/notifications` — (+ `/unread-count`, `/read-all`, `/:id/read`)
- `/referrals/me` — tableau de bord parrainage
- `/diagnostics` — diagnostics photo
- `/reviews` — avis

Format de réponse standardisé :

```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation reussie",
  "data": { },
  "timestamp": "2026-07-14T00:00:00.000Z"
}
```
