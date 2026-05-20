# ShopFlow Platform 🛒

Plateforme e-commerce headless multi-vendeurs avec paiement Stripe et analytics temps réel.

**Stack :** Next.js 14 · Node.js · PostgreSQL · Redis · Stripe · Socket.io

---

## Démarrage rapide

### 1. Prérequis

- [Node.js 20+](https://nodejs.org)
- [Docker Desktop](https://www.docker.com/products/docker-desktop)

### 2. Cloner et configurer

```bash
git clone <ton-repo> shopflow
cd shopflow

# Copier le fichier d'environnement
cp .env.example .env
```

Ouvre `.env` et renseigne tes clés Stripe (compte gratuit sur [stripe.com](https://stripe.com)).

### 3. Lancer la base de données (Docker)

```bash
docker-compose up -d
```

Cela lance PostgreSQL sur le port 5432 et Redis sur 6379.

### 4. Backend — installer et initialiser

```bash
cd backend
npm install

# Appliquer le schéma en base de données
npx prisma migrate dev --name init

# Générer le client Prisma
npx prisma generate

# Insérer les données de test
npm run db:seed

# Démarrer le serveur de développement
npm run dev
```

L'API est disponible sur **http://localhost:4000**

### 5. Frontend — installer et démarrer

```bash
cd ../frontend
npm install
npm run dev
```

La boutique est disponible sur **http://localhost:3000**

---

## Architecture des dossiers

```
shopflow/
├── docker-compose.yml          ← PostgreSQL + Redis
├── .env                        ← Variables d'environnement
│
├── backend/
│   ├── prisma/
│   │   └── schema.prisma       ← Schéma de base de données
│   └── src/
│       ├── index.js            ← Point d'entrée + WebSocket
│       ├── controllers/        ← Logique métier
│       │   ├── auth.controller.js
│       │   ├── product.controller.js
│       │   ├── order.controller.js
│       │   └── stripe.controller.js
│       ├── middlewares/
│       │   ├── auth.middleware.js    ← JWT + rôles
│       │   └── error.middleware.js  ← Gestion erreurs centralisée
│       ├── routes/             ← Définition des endpoints
│       └── config/
│           └── seed.js         ← Données de test
│
└── frontend/                   ← Next.js 14 (à venir)
```

---

## Endpoints API

### Authentification

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/auth/register` | Créer un compte |
| POST | `/api/auth/login` | Se connecter |
| GET | `/api/auth/me` | Profil connecté 🔒 |

### Produits

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api/products` | Liste avec filtres/pagination |
| GET | `/api/products/:slug` | Détail produit |
| POST | `/api/products` | Créer un produit 🔒 Vendeur |
| PUT | `/api/products/:id` | Modifier 🔒 Vendeur |
| DELETE | `/api/products/:id` | Supprimer 🔒 Vendeur |

### Commandes

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/orders` | Créer une commande 🔒 |
| GET | `/api/orders/my` | Mes commandes 🔒 |
| GET | `/api/orders/:id` | Détail commande 🔒 |
| GET | `/api/orders/admin/all` | Toutes les commandes 🔒 Admin |

### Paiement Stripe

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/stripe/create-checkout-session` | Créer session paiement 🔒 |
| POST | `/api/stripe/webhook` | Webhook Stripe (public) |
| GET | `/api/stripe/dashboard-stats` | Stats analytics 🔒 |

---

## Tester l'API avec curl

```bash
# 1. Créer un compte
curl -X POST http://localhost:4000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.fr","password":"password123","role":"BUYER"}'

# 2. Se connecter
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"acheteur@shopflow.fr","password":"password123"}'
# → copier le token JWT retourné

# 3. Lister les produits
curl http://localhost:4000/api/products

# 4. Rechercher
curl "http://localhost:4000/api/products?search=casque&page=1&limit=5"
```

---

## Stripe en mode test

1. Crée un compte sur [stripe.com](https://stripe.com) (gratuit)
2. Dans ton dashboard Stripe → Développeurs → Clés API → copie la **clé secrète test**
3. Pour tester les webhooks en local :
   ```bash
   npm install -g stripe-cli
   stripe login
   stripe listen --forward-to localhost:4000/api/stripe/webhook
   ```
4. Carte de test : `4242 4242 4242 4242` · date future · CVC quelconque

---

## Prochaines étapes

- [ ] **Frontend Next.js** — boutique, panier, checkout
- [ ] **Dashboard analytics** — graphiques CA, commandes en temps réel
- [ ] **Upload images** — AWS S3 avec présigned URLs
- [ ] **Emails** — confirmation commande avec Resend
- [ ] **Déploiement** — Railway (backend) + Vercel (frontend)
