-- Create PerkyCard schema tables
-- This migration adds the PerkyCard loyalty card system tables

-- Create UserRole enum
CREATE TYPE "UserRole" AS ENUM ('MERCHANT', 'ADMIN');

-- Create SubscriptionStatus enum
CREATE TYPE "SubscriptionStatus" AS ENUM ('FREE', 'ACTIVE', 'CANCELLED', 'PAST_DUE', 'SUSPENDED');

-- Create AnalyticsEvent enum
CREATE TYPE "AnalyticsEvent" AS ENUM (
  'CARD_CREATED', 'CARD_UPDATED', 'CARD_DELETED', 
  'CUSTOMER_CREATED', 'CUSTOMER_UPDATED', 
  'STAMP_ADDED', 'STAMP_REDEEMED', 'REWARD_REDEEMED', 
  'QR_SCANNED', 'LOGIN', 'LOGOUT', 
  'SUBSCRIPTION_STARTED', 'SUBSCRIPTION_CANCELLED', 'SUBSCRIPTION_UPDATED'
);

-- Create Users table (extends existing auth.users if present)
CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL UNIQUE,
  "password" TEXT NOT NULL,
  "firstName" TEXT NOT NULL,
  "lastName" TEXT NOT NULL,
  "role" "UserRole" NOT NULL DEFAULT 'MERCHANT',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "businessName" TEXT,
  "businessAddress" TEXT,
  "businessPhone" TEXT,
  "businessEmail" TEXT,
  "businessLogo" TEXT,
  "businessWebsite" TEXT,
  "stripeCustomerId" TEXT,
  "stripeSubscriptionId" TEXT,
  "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'FREE',
  "subscriptionEndDate" TIMESTAMP(3)
);

-- Create Cards table
CREATE TABLE IF NOT EXISTS "cards" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "title" TEXT NOT NULL,
  "description" TEXT,
  "totalStamps" INTEGER NOT NULL,
  "reward" TEXT NOT NULL,
  "primaryColor" TEXT NOT NULL DEFAULT '#3B82F6',
  "secondaryColor" TEXT NOT NULL DEFAULT '#1E40AF',
  "backgroundColor" TEXT NOT NULL DEFAULT '#FFFFFF',
  "icon" TEXT,
  "qrCode" TEXT NOT NULL UNIQUE,
  "qrCodeImage" TEXT,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "isPublic" BOOLEAN NOT NULL DEFAULT true,
  "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "validUntil" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "merchantId" TEXT NOT NULL,
  CONSTRAINT "cards_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Customers table
CREATE TABLE IF NOT EXISTS "customers" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT,
  "phone" TEXT,
  "firstName" TEXT,
  "lastName" TEXT,
  "dateOfBirth" TIMESTAMP(3),
  "notes" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "merchantId" TEXT NOT NULL,
  CONSTRAINT "customers_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Stamps table
CREATE TABLE IF NOT EXISTS "stamps" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "stampNumber" INTEGER NOT NULL,
  "notes" TEXT,
  "location" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "cardId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  CONSTRAINT "stamps_cardId_fkey" FOREIGN KEY ("cardId") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "stamps_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create Analytics table
CREATE TABLE IF NOT EXISTS "analytics" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "eventType" "AnalyticsEvent" NOT NULL,
  "eventData" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "merchantId" TEXT NOT NULL,
  CONSTRAINT "analytics_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- Create unique index for customers
CREATE UNIQUE INDEX IF NOT EXISTS "customers_merchantId_email_key" ON "customers"("merchantId", "email");

-- Create unique index for stamps
CREATE UNIQUE INDEX IF NOT EXISTS "stamps_cardId_customerId_stampNumber_key" ON "stamps"("cardId", "customerId", "stampNumber");

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS "cards_merchantId_idx" ON "cards"("merchantId");
CREATE INDEX IF NOT EXISTS "cards_qrCode_idx" ON "cards"("qrCode");
CREATE INDEX IF NOT EXISTS "cards_isActive_idx" ON "cards"("isActive");
CREATE INDEX IF NOT EXISTS "customers_merchantId_idx" ON "customers"("merchantId");
CREATE INDEX IF NOT EXISTS "stamps_cardId_idx" ON "stamps"("cardId");
CREATE INDEX IF NOT EXISTS "stamps_customerId_idx" ON "stamps"("customerId");
CREATE INDEX IF NOT EXISTS "analytics_merchantId_idx" ON "analytics"("merchantId");
CREATE INDEX IF NOT EXISTS "analytics_eventType_idx" ON "analytics"("eventType");
CREATE INDEX IF NOT EXISTS "analytics_createdAt_idx" ON "analytics"("createdAt");