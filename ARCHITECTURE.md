# PerkyCard Architecture Documentation

## 🏗 System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Frontend (Vercel)                              │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│
│  │Landing Page   │  │Merchant       │  │Admin          │  │Customer       ││
│  │               │  │Dashboard      │  │Dashboard      │  │Scan Flow      ││
│  │• Signup       │  │• Card CRUD    │  │• Merchant Mgmt│  │• QR Scanner   ││
│  │• Login        │  │• Analytics    │  │• Revenue View │  │• Stamp Counter││
│  │• Pricing      │  │• Settings     │  │• Customer View│  │• Reward Screen││
│  └──────┬────────┘  └──────┬────────┘  └──────┬────────┘  └──────┬────────┘│
│         │                    │                    │                    │        │
│         └────────────────────┴────────────────────┴────────────────────┘        │
│                                  │React Router + React Query                        │
└──────────────────────────────────┼──────────────────────────────────────────────────┘
                                   │HTTPS/REST API
┌──────────────────────────────────┼──────────────────────────────────────────────────┐
│                                  ▼                                              │
│                    Backend API (Railway)                                        │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│
│  │Authentication │  │Merchant API  │  │Admin API     │  │Customer API  ││
│  │               │  │              │  │              │  │              ││
│  │• JWT Tokens   │  │• Card Mgmt   │  │• Merchant    │  │• Stamp Logic ││
│  │• Rate Limiting│  │• Analytics   │  │  Management  │  │• QR Processing││
│  │• Validation   │  │• Billing     │  │• Revenue     │  │• Customer ID  ││
│  └──────┬────────┘  └──────┬────────┘  └──────┬────────┘  └──────┬────────┘│
│         │                    │                    │                    │        │
│         └────────────────────┴────────────────────┴────────────────────┘        │
│                                  │Express.js + Middleware                           │
└──────────────────────────────────┼──────────────────────────────────────────────────┘
                                   │Prisma ORM
┌──────────────────────────────────┼──────────────────────────────────────────────────┐
│                                  ▼                                              │
│                    PostgreSQL (Railway)                                         │
├─────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐│
│  │Merchant Table │  │Card Table   │  │Customer     │  │Audit Log    ││
│  │              │  │             │  │Table        │  │Table        ││
│  │• User Auth   │  │• Card Data  │  │• Stamp Data │  │• Activity   ││
│  │• Plan Info   │  │• QR Codes   │  │• Customer   │  │• Security   ││
│  │• Settings    │  │• Rules      │  │  Tracking   │  │• Compliance ││
│  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘│
└─────────────────────────────────────────────────────────────────────────┘
```

## 📊 Data Flow Diagram

### Customer Scan Flow
```
Customer → Scan QR Code → Backend API → Validate Card → 
Identify Customer → Increment Stamp → Check Reward → 
Return Response → Display Result
```

### Merchant Card Creation Flow
```
Merchant → Login → Create Card → Generate QR → 
Save to Database → Return Card Data → Display QR
```

### Stripe Subscription Flow
```
Merchant → Choose Plan → Stripe Checkout → Payment → 
Webhook → Update Database → Activate Features
```

## 🔐 Security Architecture

### Authentication Layers
1. **JWT Token Authentication**
   - 30-day expiry
   - HTTP-only cookies
   - Refresh token rotation

2. **Rate Limiting**
   - Authentication: 10 req/min
   - Stamp creation: 5 req/min per customer
   - General API: 100 req/min

3. **Input Validation**
   - Joi validation middleware
   - SQL injection prevention
   - XSS protection

4. **Data Protection**
   - Password hashing (bcrypt)
   - CORS configuration
   - Helmet.js security headers

## 🗄 Database Design

### Entity Relationships
```
Merchant (1) ───┐
                │
                ├── (N) Card (N) ───┐
                │                    │
                │                    ├── (N) Customer (N)
                │                    │
Admin (1) ──────┘                    │
                                     │
Stripe Subscription (1) ──────────────┘
```

### Key Indexes
- `Merchant.email` - Unique, fast login
- `Card.merchantId` - Fast merchant card queries
- `Customer.cardId` - Fast customer lookups
- `Customer.identifier` - Fast customer identification

## 🚀 Scalability Considerations

### Horizontal Scaling
- Stateless API design
- JWT token authentication
- Database connection pooling
- Redis caching ready

### Performance Optimization
- Database indexing strategy
- Query optimization
- Image CDN for QR codes
- Frontend code splitting

### Cost Optimization (Free Tier)
- Railway free tier limits
- Vercel function limits
- PostgreSQL row limits
- Stripe test mode

## 📱 QR Code System Design

### QR Code Generation
```typescript
interface QRCodeData {
  cardId: string;
  merchantId: string;
  timestamp: number;
  signature: string; // HMAC for security
}
```

### QR Code Validation
1. Decode QR data
2. Verify HMAC signature
3. Check card existence
4. Validate merchant status
5. Process stamp request

## 💳 Stripe Integration Architecture

### Webhook Processing
```
Stripe Event → Webhook Endpoint → Validate Signature →
Process Event → Update Database → Send Notifications
```

### Subscription Management
- Trial period handling
- Plan upgrade/downgrade
- Usage limit enforcement
- Grace period management

## 📧 Email System Design

### Email Templates
- Welcome email
- Subscription confirmation
- Reward notification
- Account alerts

### Email Queue
- Async processing
- Retry mechanism
- Rate limiting
- Delivery tracking

## 🧪 Testing Strategy

### Unit Tests
- Service layer tests
- Utility function tests
- Database model tests

### Integration Tests
- API endpoint tests
- Authentication tests
- Stripe webhook tests

### E2E Tests
- Customer scan flow
- Merchant card creation
- Subscription flow

## 📈 Monitoring & Analytics

### Application Metrics
- API response times
- Error rates
- Database performance
- QR scan analytics

### Business Metrics
- Merchant growth
- Subscription revenue
- Customer engagement
- Reward redemption rates

## 🛠 Development Workflow

### Local Development
1. Docker for PostgreSQL
2. Prisma Studio for DB management
3. React Query DevTools
4. Stripe CLI for webhooks

### CI/CD Pipeline
1. GitHub Actions
2. Automated testing
3. Railway deployment
4. Vercel deployment

## 🔧 Maintenance

### Database Maintenance
- Regular backups
- Index optimization
- Data archiving
- Performance monitoring

### Security Updates
- Dependency updates
- Security patches
- Vulnerability scanning
- Audit log review

---

This architecture is designed for scalability, security, and cost-effectiveness while maintaining simplicity for students and beginners.