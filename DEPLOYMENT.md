# 🚀 Deployment Guide

This guide will walk you through deploying PerkyCard to production using free hosting services.

## 📋 Prerequisites

- Node.js 18+ installed
- Git repository initialized
- Railway account (free)
- Vercel account (free)
- PostgreSQL database (Railway provides free tier)

## 🌐 Frontend Deployment (Vercel)

### 1. Connect to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel
```

### 2. Environment Variables

Add these environment variables in Vercel dashboard:

```bash
VITE_API_URL=https://your-backend-url.up.railway.app
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
```

### 3. Automatic Deployments

- Vercel automatically deploys on git push to main branch
- Preview deployments on pull requests
- Custom domain setup available in free tier

## 🗄️ Backend Deployment (Railway)

### 1. Connect to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login to Railway
railway login

# Initialize project
railway init

# Deploy
railway up
```

### 2. Environment Variables

Set these in Railway dashboard:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:port/database

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=30d

# Frontend URL
FRONTEND_URL=https://your-frontend-url.vercel.app

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret

# Email (using Resend - free tier)
EMAIL_API_KEY=your_resend_api_key
EMAIL_FROM=noreply@yourdomain.com

# Node environment
NODE_ENV=production
```

### 3. Database Setup

```bash
# Connect to Railway PostgreSQL
railway add --service postgresql

# Run migrations
railway run npm run db:migrate

# Generate Prisma client
railway run npm run db:generate
```

## 🔧 Production Checklist

### Security
- [ ] Change JWT secret from default
- [ ] Enable CORS for production domain
- [ ] Set up rate limiting
- [ ] Configure helmet security headers
- [ ] Use HTTPS (automatic on Vercel/Railway)

### Database
- [ ] Create PostgreSQL database
- [ ] Run Prisma migrations
- [ ] Set up database backups
- [ ] Configure connection pooling

### Monitoring
- [ ] Health check endpoint configured
- [ ] Error logging set up
- [ ] Performance monitoring
- [ ] Uptime alerts configured

### Features
- [ ] QR code generation working
- [ ] Email notifications configured
- [ ] Stripe webhooks set up
- [ ] File upload/storage configured

## 🚀 Quick Deploy Commands

### Frontend (Vercel)
```bash
cd perkycard-frontend
npm install
npm run build
vercel --prod
```

### Backend (Railway)
```bash
cd perkycard-backend
npm install
railway login
railway up
railway run npm run db:migrate
```

## 📊 Free Tier Limits

### Vercel Free Tier
- 100GB bandwidth/month
- 6000 build minutes/month
- Serverless functions (10s timeout)
- Automatic HTTPS & CDN

### Railway Free Tier
- 500 hours/month (enough for 1 app)
- 1GB memory
- Shared CPU
- 1GB PostgreSQL database
- Automatic HTTPS

## 🔍 Testing Deployment

After deployment, test these endpoints:

```bash
# Frontend
https://your-frontend.vercel.app

# Backend Health Check
https://your-backend.up.railway.app/health

# API Test
curl https://your-backend.up.railway.app/api
```

## 🛠️ Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Verify environment variables
   - Check build logs in dashboard

2. **Database Connection**
   - Verify DATABASE_URL format
   - Check PostgreSQL is running
   - Ensure migrations are applied

3. **CORS Issues**
   - Update CORS_ORIGIN in backend
   - Check frontend API URL configuration

4. **Environment Variables**
   - Double-check variable names
   - Ensure no missing variables
   - Verify values are correct

### Support Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app/)
- [Prisma Deployment Guide](https://www.prisma.io/docs/guides/deployment/)

## 📈 Scaling Considerations

When ready to scale beyond free tier:

1. **Upgrade Railway** for more resources
2. **Vercel Pro** for higher limits
3. **Consider CDN** for global performance
4. **Database scaling** with connection pooling
5. **Monitoring tools** like Sentry or DataDog

---

**🎯 Ready to deploy?** The project structure is production-ready with proper error handling, security middleware, and scalable architecture. Follow the steps above and your PerkyCard SaaS will be live!