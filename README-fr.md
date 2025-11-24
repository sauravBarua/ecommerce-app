# 🛒 Application E-Commerce Paris

Une application e-commerce full-stack construite avec des technologies web modernes, comprenant une API backend robuste et une interface frontend intuitive.

## 🏗️ Architecture du Projet

Ce projet se compose de deux applications principales :

- **API Backend** (`ecommerce-backend/`) - API RESTful construite avec Express.js, TypeScript et Prisma
- **Application Web Frontend** (`ecommerce-frontend/`) - Application Next.js avec React et TypeScript

## ✨ Fonctionnalités

### 🔧 Fonctionnalités Backend

- **Authentification et Autorisation** - Authentification JWT avec contrôle d'accès basé sur les rôles
- **Gestion des Utilisateurs** - Rôles Admin, Client et Super Admin
- **Gestion des Produits** - Opérations CRUD avec catégories et marques
- **Gestion des Commandes** - Cycle de vie complet des commandes avec intégration de paiement
- **Téléchargement de Fichiers** - Intégration Cloudinary pour le téléchargement d'images
- **Base de Données** - PostgreSQL avec Prisma ORM
- **Traitement des Paiements** - Intégration Stripe
- **Recherche** - Intégration MeiliSearch pour une recherche rapide des produits
- **Journalisation** - Logger Winston avec rotation quotidienne des fichiers
- **Email** - Nodemailer pour les emails transactionnels

### 🎨 Fonctionnalités Frontend

- **Interface Moderne** - Construite avec Next.js 14, Tailwind CSS et shadcn/ui
- **Gestion d'État** - Redux Toolkit pour l'état global
- **Authentification** - Gestion des tokens JWT avec rafraîchissement automatique
- **Design Responsif** - Approche mobile-first avec composants Radix UI
- **Formulaires** - React Hook Form avec validation Zod
- **Animations** - Framer Motion pour des interactions fluides
- **Icônes** - Lucide React et React Icons

## 📊 Schéma de Base de Données (ERD)

L'application utilise une base de données PostgreSQL avec les entités principales suivantes :

![Diagramme ERD E-Commerce](./ecommerce-app-erd.png)

```
User (Utilisateur)
├── Admin (Administrateur)
└── Customer (Client)

Product (Produit)
├── Category (Catégorie)
├── Brand (Marque)
├── Review (Avis)
└── OrderItem (Article de Commande)

Order (Commande)
├── OrderItem (Article de Commande)
├── Payment (Paiement)
└── Address (Adresse)

Address (Adresse - partagée par Admin, Client, Commande)
```

### Relations Clés :

- **Utilisateurs** peuvent être Admins ou Clients (un-à-un)
- **Produits** appartiennent à des Catégories et Marques (plusieurs-à-un)
- **Commandes** contiennent plusieurs Articles de Commande (un-à-plusieurs)
- **Clients** peuvent passer plusieurs Commandes (un-à-plusieurs)
- **Produits** peuvent avoir plusieurs Avis (un-à-plusieurs)
- **Commandes** ont des Paiements associés (un-à-un)

## 🛒 Paiement avec Stripe

L'application intègre Stripe pour le traitement sécurisé des paiements :

### Configuration Stripe

- **Paiements Sécurisés** - Traitement des cartes de crédit via Stripe
- **Webhooks** - Gestion des événements de paiement en temps réel
- **Support Multi-Devises** - Paiements en différentes devises
- **Paiements Mobiles** - Support complet pour Apple Pay et Google Pay
- **Interface de Checkout** - Interface de paiement personnalisée et sécurisée

### Variables d'Environnement Stripe

```env
STRIPE_SECRET_KEY="sk_test_..." # Clé secrète Stripe
STRIPE_PUBLISHABLE_KEY="pk_test_..." # Clé publique Stripe
STRIPE_WEBHOOK_SECRET="whsec_..." # Secret du webhook
```

## 🚀 Démarrage

### Prérequis

- Node.js (v18+)
- Base de données PostgreSQL
- Compte Cloudinary (pour le téléchargement d'images)
- Compte Stripe (pour les paiements)
- Instance MeiliSearch (pour la recherche)

### Variables d'Environnement

Créez des fichiers `.env` dans les répertoires backend et frontend :

#### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ecommerce_db"
JWT_SECRET="votre-secret-jwt"
JWT_EXPIRES_IN="7d"
BCRYPT_SALT_ROUNDS=12
CLOUDINARY_CLOUD_NAME="votre-nom-cloudinary"
CLOUDINARY_API_KEY="votre-cle-api"
CLOUDINARY_API_SECRET="votre-secret-api"
STRIPE_SECRET_KEY="votre-cle-secrete-stripe"
MEILI_HOST="http://localhost:7700"
MEILI_MASTER_KEY="votre-cle-meilisearch"
EMAIL_FROM="noreply@votresite.com"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="votre-email@gmail.com"
EMAIL_PASS="votre-mot-de-passe-app"
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_BASE_URL="http://localhost:5000/api/v1"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="votre-nom-cloudinary"
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="votre-cle-publique-stripe"
```

### Installation et Configuration

1. **Cloner le dépôt**

   ```bash
   git clone <url-du-depot>
   cd ecommerce-app
   ```

2. **Configuration Backend**

   ```bash
   cd ecommerce-backend
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```

3. **Configuration Frontend**

   ```bash
   cd ecommerce-frontend
   npm install
   npm run dev
   ```

4. **Accéder aux applications**
   - API Backend : http://localhost:5000
   - Application Frontend : http://localhost:3000

## 📁 Structure du Projet

### Structure Backend

```
ecommerce-backend/
├── src/
│   ├── app/
│   │   ├── middlewares/     # Middlewares Express
│   │   ├── modules/         # Modules de fonctionnalités
│   │   └── routes/          # Routes API
│   ├── config/             # Fichiers de configuration
│   ├── errors/             # Gestion des erreurs
│   ├── helpers/            # Fonctions utilitaires
│   ├── interfaces/         # Interfaces TypeScript
│   └── shared/             # Utilitaires partagés
├── prisma/
│   ├── schema.prisma       # Schéma de base de données
│   └── migrations/         # Migrations de base de données
├── logs/                   # Logs Winston
└── uploads/               # Téléchargements de fichiers locaux
```

### Structure Frontend

```
ecommerce-frontend/
├── src/
│   ├── app/               # Répertoire app Next.js
│   ├── components/        # Composants React
│   │   ├── features/      # Composants spécifiques aux fonctionnalités
│   │   ├── layouts/       # Composants de mise en page
│   │   ├── sections/      # Sections de page
│   │   ├── Shared/        # Composants partagés
│   │   └── ui/           # Primitives UI
│   ├── redux/            # Store et slices Redux
│   ├── services/         # Services API
│   ├── types/            # Types TypeScript
│   └── utils/            # Fonctions utilitaires
└── public/               # Ressources statiques
```

## 🛠️ Scripts Disponibles

### Scripts Backend

```bash
npm run dev          # Démarrer le serveur de développement
npm run build        # Construire pour la production
npm start           # Démarrer le serveur de production
npm run generate-slugs # Générer les slugs produit/catégorie
```

### Scripts Frontend

```bash
npm run dev         # Démarrer le serveur de développement
npm run build       # Construire pour la production
npm start          # Démarrer le serveur de production
npm run lint       # Exécuter ESLint
```

## 🔐 Authentification API

L'API utilise des tokens JWT pour l'authentification. Incluez le token dans l'en-tête Authorization :

```
Authorization: Bearer <votre-token-jwt>
```

### Rôles Utilisateur

- **SUPER_ADMIN** - Accès complet au système
- **ADMIN** - Gestion des produits et commandes
- **CUSTOMER** - Passer des commandes et laisser des avis

## 📚 Documentation API

Le backend fournit des endpoints RESTful pour :

- `/auth` - Authentification (connexion, inscription, rafraîchissement)
- `/users` - Gestion des utilisateurs
- `/products` - Opérations CRUD des produits
- `/categories` - Gestion des catégories
- `/brands` - Gestion des marques
- `/orders` - Traitement des commandes
- `/payments` - Gestion des paiements
- `/reviews` - Avis sur les produits

## 🧪 Tests

Exécuter les tests pour les deux applications :

```bash
# Tests Backend
cd ecommerce-backend
npm test

# Tests Frontend
cd ecommerce-frontend
npm test
```

## 🚢 Déploiement

### Déploiement Backend (Vercel)

Le backend est configuré pour le déploiement Vercel avec `vercel.json`.

### Déploiement Frontend

Le frontend Next.js peut être déployé sur Vercel, Netlify, ou tout fournisseur d'hébergement Node.js.

## 🤝 Contribution

1. Forkez le dépôt
2. Créez une branche de fonctionnalité (`git checkout -b feature/fonctionnalite-incroyable`)
3. Commitez vos changements (`git commit -m 'Ajouter une fonctionnalité incroyable'`)
4. Poussez vers la branche (`git push origin feature/fonctionnalite-incroyable`)
5. Ouvrez une Pull Request

## 📝 Licence

Ce projet est sous licence MIT - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👨‍💻 Auteur

**Saurav BARUA**

## 🙏 Remerciements

- [Next.js](https://nextjs.org/) pour le framework frontend
- [Prisma](https://prisma.io/) pour l'ORM de base de données
- [Tailwind CSS](https://tailwindcss.com/) pour le styling
- [shadcn/ui](https://ui.shadcn.com/) pour les composants UI
- [Stripe](https://stripe.com/) pour le traitement des paiements
- [Cloudinary](https://cloudinary.com/) pour la gestion d'images

---

Pour une documentation plus détaillée, consultez les fichiers README individuels dans chaque répertoire de projet.
