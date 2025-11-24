# 🛒 Paris E-Commerce Application

A full-stack e-commerce application built with modern web technologies, featuring a robust backend API and an intuitive frontend interface.

## 🏗️ Project Architecture

This project consists of two main applications:

- **Backend API** (`ecommerce-backend/`) - RESTful API built with Express.js, TypeScript, and Prisma
- **Frontend Web App** (`ecommerce-frontend/`) - Next.js application with React and TypeScript

## ✨ Features

### 🔧 Backend Features

- **Authentication & Authorization** - JWT-based auth with role-based access control
- **User Management** - Admin, Customer, and Super Admin roles
- **Product Management** - CRUD operations with categories and brands
- **Order Management** - Complete order lifecycle with payment integration
- **File Upload** - Cloudinary integration for image uploads
- **Database** - PostgreSQL with Prisma ORM
- **Payment Processing** - Stripe integration
- **Search** - MeiliSearch integration for fast product search
- **Logging** - Winston logger with daily rotating files
- **Email** - Nodemailer for transactional emails

### 🎨 Frontend Features

- **Modern UI** - Built with Next.js 14, Tailwind CSS, and shadcn/ui
- **State Management** - Redux Toolkit for global state
- **Authentication** - JWT token management with automatic refresh
- **Responsive Design** - Mobile-first approach with Radix UI components
- **Forms** - React Hook Form with Zod validation
- **Animations** - Framer Motion for smooth interactions
- **Icons** - Lucide React and React Icons

## 📊 Database Schema (ERD)

The application uses a PostgreSQL database with the following main entities:

![E-Commerce Database ERD](./ecommerce-app-erd.png)

```
User
├── Admin
└── Customer

Product
├── Category
├── Brand
├── Review
└── OrderItem

Order
├── OrderItem
├── Payment
└── Address

Address (shared by Admin, Customer, Order)
```

### Key Relationships:

- **Users** can be Admins or Customers (one-to-one)
- **Products** belong to Categories and Brands (many-to-one)
- **Orders** contain multiple OrderItems (one-to-many)
- **Customers** can place multiple Orders (one-to-many)
- **Products** can have multiple Reviews (one-to-many)
- **Orders** have associated Payments (one-to-one)

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL database
- Cloudinary account (for image uploads)
- Stripe account (for payments)
- MeiliSearch instance (for search)

### Environment Variables

Create `.env` files in both backend and frontend directories:

#### Backend (.env)

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ecommerce_db"
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="7d"
BCRYPT_SALT_ROUNDS=12
CLOUDINARY_CLOUD_NAME="your-cloudinary-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
STRIPE_SECRET_KEY="your-stripe-secret-key"
MEILI_HOST="http://localhost:7700"
MEILI_MASTER_KEY="your-meilisearch-key"
EMAIL_FROM="noreply@yoursite.com"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT=587
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
```

#### Frontend (.env.local)

```env
NEXT_PUBLIC_API_BASE_URL="http://localhost:5000/api/v1"
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME="your-cloudinary-name"
```

### Installation & Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd ecommerce-app
   ```

2. **Setup Backend**

   ```bash
   cd ecommerce-backend
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run dev
   ```

3. **Setup Frontend**

   ```bash
   cd ecommerce-frontend
   npm install
   npm run dev
   ```

4. **Access the applications**
   - Backend API: http://localhost:5000
   - Frontend App: http://localhost:3000

## 📁 Project Structure

### Backend Structure

```
ecommerce-backend/
├── src/
│   ├── app/
│   │   ├── middlewares/     # Express middlewares
│   │   ├── modules/         # Feature modules
│   │   └── routes/          # API routes
│   ├── config/             # Configuration files
│   ├── errors/             # Error handling
│   ├── helpers/            # Utility functions
│   ├── interfaces/         # TypeScript interfaces
│   └── shared/             # Shared utilities
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── migrations/         # Database migrations
├── logs/                   # Winston logs
└── uploads/               # Local file uploads
```

### Frontend Structure

```
ecommerce-frontend/
├── src/
│   ├── app/               # Next.js app directory
│   ├── components/        # React components
│   │   ├── features/      # Feature-specific components
│   │   ├── layouts/       # Layout components
│   │   ├── sections/      # Page sections
│   │   ├── Shared/        # Shared components
│   │   └── ui/           # UI primitives
│   ├── redux/            # Redux store and slices
│   ├── services/         # API services
│   ├── types/            # TypeScript types
│   └── utils/            # Utility functions
└── public/               # Static assets
```

## 🛠️ Available Scripts

### Backend Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start           # Start production server
npm run generate-slugs # Generate product/category slugs
```

### Frontend Scripts

```bash
npm run dev         # Start development server
npm run build       # Build for production
npm start          # Start production server
npm run lint       # Run ESLint
```

## 🔐 API Authentication

The API uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles

- **SUPER_ADMIN** - Full system access
- **ADMIN** - Product and order management
- **CUSTOMER** - Place orders and reviews

## 📚 API Documentation

The backend provides RESTful endpoints for:

- `/auth` - Authentication (login, register, refresh)
- `/users` - User management
- `/products` - Product CRUD operations
- `/categories` - Category management
- `/brands` - Brand management
- `/orders` - Order processing
- `/payments` - Payment handling
- `/reviews` - Product reviews

## 🧪 Testing

Run tests for both applications:

```bash
# Backend tests
cd ecommerce-backend
npm test

# Frontend tests
cd ecommerce-frontend
npm test
```

## 🚢 Deployment

### Backend Deployment (Vercel)

The backend is configured for Vercel deployment with `vercel.json`.

### Frontend Deployment

The Next.js frontend can be deployed on Vercel, Netlify, or any Node.js hosting provider.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 Author

**Saurav BARUA**

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) for the frontend framework
- [Prisma](https://prisma.io/) for the database ORM
- [Tailwind CSS](https://tailwindcss.com/) for styling
- [shadcn/ui](https://ui.shadcn.com/) for UI components
- [Stripe](https://stripe.com/) for payment processing
- [Cloudinary](https://cloudinary.com/) for image management

---

For more detailed documentation, check the individual README files in each project directory.
