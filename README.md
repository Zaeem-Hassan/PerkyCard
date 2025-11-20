# PerkyCard - QR-Based Digital Loyalty Card System

A modern SaaS platform for merchants to create digital loyalty stamp cards. Customers scan QR codes to collect stamps and earn rewards. Built for students and beginners with free-tier hosting in mind.

## 🚀 Features

### Merchant Features
- ✅ Email/password signup & login with JWT authentication
- ✅ Create loyalty cards with custom title and stamp requirements
- ✅ Auto-generated QR codes for customer scanning
- ✅ View customer stamp counts and progress
- ✅ Reset customer progress
- ✅ Dashboard analytics (total scans, rewards delivered, active customers)
- ✅ Stripe-powered subscription plans (Starter + Pro)
- ✅ Trial mode for new merchants
- ✅ Business settings (name, logo upload)

### Customer Features
- ✅ Scan merchant QR codes to collect stamps
- ✅ Multiple identification methods (phone, email, anonymous ID)
- ✅ Automatic reward triggering when stamp goal reached
- ✅ Success screen upon reward achievement

### Admin Features
- ✅ Admin login and dashboard
- ✅ List and manage all merchants
- ✅ View merchant usage statistics
- ✅ Suspend merchant accounts
- ✅ Revenue tracking via Stripe API
- ✅ View customers for any merchant

## 🛠 Tech Stack

**Backend:**
- Node.js + Express.js
- PostgreSQL + Prisma ORM
- JWT Authentication (30-day expiry)
- QR Code generation (qrcode npm package)
- Stripe Subscriptions
- Nodemailer for emails

**Frontend:**
- React + Vite + TypeScript
- Tailwind CSS
- React Query for API fetching
- React Router for navigation
- Axios for HTTP requests

**Hosting:**
- Backend: Railway (free tier)
- Database: Railway PostgreSQL (free tier)
- Frontend: Vercel (free tier)

## 📁 Project Structure

```
perkycard/
├── api/                          # Backend Express server
│   ├── src/
│   │   ├── controllers/          # Route controllers
│   │   ├── middleware/           # Auth, validation, rate limiting
│   │   ├── routes/               # API route definitions
│   │   ├── services/             # Business logic
│   │   ├── utils/                # Helper functions
│   │   ├── prisma/               # Database schema and migrations
│   │   └── config/               # Configuration files
│   ├── uploads/                  # File uploads (logos, etc)
│   └── server.ts                 # Express server entry point
├── src/                          # Frontend React app
│   ├── components/               # Reusable UI components
│   ├── pages/                    # Page components
│   ├── hooks/                    # Custom React hooks
│   ├── utils/                    # Frontend utilities
│   ├── services/                 # API service functions
│   ├── types/                    # TypeScript type definitions
│   └── App.tsx                   # Main React app
├── shared/                       # Shared types between frontend/backend
└── scripts/                      # Deployment and utility scripts
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18+)
- PostgreSQL database
- Stripe account
- Railway account
- Vercel account

### 1. Clone and Install
```bash
git clone <your-repo>
cd perkycard

# Install dependencies
npm install
cd api && npm install && cd ..
```

### 2. Environment Variables

Create `.env` files:

**Backend (.env):**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/perkycard"
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="30d"
STRIPE_SECRET_KEY="sk_test_your_stripe_secret_key"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret"
FRONTEND_URL="http://localhost:5173"
EMAIL_HOST="smtp.gmail.com"
EMAIL_PORT="587"
EMAIL_USER="your-email@gmail.com"
EMAIL_PASS="your-app-password"
```

**Frontend (.env):**
```env
VITE_API_URL="http://localhost:3000/api"
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_your_stripe_publishable_key"
```

### 3. Database Setup
```bash
cd api
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Development
```bash
# Terminal 1 - Backend
cd api && npm run dev

# Terminal 2 - Frontend
npm run dev
```

## 📊 Database Schema

### Merchant
- `id`: Unique identifier
- `email`: Unique email address
- `password`: Hashed password
- `name`: Business name
- `plan`: Subscription plan (free/starter/pro)
- `createdAt`: Account creation date

### Card
- `id`: Unique identifier
- `merchantId`: Owner merchant ID
- `title`: Card title
- `requiredStamps`: Number of stamps needed for reward
- `qrUrl`: Generated QR code URL
- `createdAt`: Creation date

### Customer
- `id`: Unique identifier
- `cardId`: Associated card ID
- `identifier`: Customer identifier (phone/email/hash)
- `stampCount`: Current stamp count
- `lastStampAt`: Last stamp timestamp

## 🔒 Security Features

- JWT tokens with 30-day expiry
- HTTP-only cookies for token storage
- Rate limiting on stamp endpoint
- Input validation and sanitization
- Password hashing with bcrypt
- CORS protection
- Helmet.js security headers

## 💳 Stripe Integration

### Subscription Plans
- **Free**: 1 card, 100 customers max
- **Starter**: 5 cards, 1000 customers max ($9/month)
- **Pro**: Unlimited cards and customers ($29/month)

### Setup Instructions
1. Create Stripe account
2. Set up subscription products
3. Configure webhook endpoint: `https://your-domain.com/api/billing/webhook`
4. Add webhook events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

## 🚀 Deployment

### Railway (Backend + Database)
1. Connect GitHub repo to Railway
2. Add environment variables
3. Deploy PostgreSQL database
4. Deploy backend service
5. Run migrations: `npx prisma migrate deploy`

### Vercel (Frontend)
1. Connect GitHub repo to Vercel
2. Configure environment variables
3. Deploy with zero configuration

## 📱 QR Code System

Each loyalty card generates a unique QR code pointing to:
```
https://your-domain.com/scan/{card_id}
```

Customer scan flow:
1. Customer scans QR code
2. System identifies or creates customer
3. Increments stamp count
4. Checks if reward threshold reached
5. Returns success/reward screen

## 📧 Email System

Automated emails for:
- Welcome to new merchants
- Subscription confirmations
- Reward notifications to customers
- Account alerts

## 🧪 Testing

```bash
# Run backend tests
cd api && npm test

# Run frontend tests
npm test

# Seed test data
cd api && npm run seed
```

## 📈 Analytics

Merchant dashboard shows:
- Total QR scans
- Rewards delivered
- Active customers
- Stamp completion rate
- Revenue tracking (for admin)

## 🔧 API Rate Limits

- Authentication: 10 requests per minute
- Stamp creation: 5 requests per minute per customer
- General API: 100 requests per minute

## 🛠 Development Tools

- ESLint for code linting
- Prettier for code formatting
- TypeScript for type safety
- Prisma Studio for database management
- React Query DevTools for API debugging

## 📚 Support

For issues and questions:
- Check the troubleshooting guide
- Review API documentation
- Contact support team

## 📝 License

MIT License - Feel free to use for personal and commercial projects.

---

Built with ❤️ for students and beginners. Happy coding! 🚀