// User types
export interface User {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  role: 'merchant' | 'admin';
  plan: 'free' | 'starter' | 'pro';
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Card types
export interface Card {
  id: string;
  merchantId: string;
  title: string;
  requiredStamps: number;
  qrUrl?: string;
  createdAt: string;
}

export interface CreateCardRequest {
  title: string;
  requiredStamps: number;
}

// Customer types
export interface Customer {
  id: string;
  cardId: string;
  identifier: string; // phone, email, or hashed ID
  stampCount: number;
  lastStampAt?: string;
}

export interface StampResponse {
  customer: Customer;
  rewardTriggered: boolean;
  message: string;
}

// Analytics types
export interface MerchantAnalytics {
  totalScans: number;
  totalRewards: number;
  activeCustomers: number;
  totalCustomers: number;
  recentStamps: {
    date: string;
    count: number;
  }[];
}

// Subscription types
export interface SubscriptionPlan {
  id: string;
  name: 'free' | 'starter' | 'pro';
  price: number;
  features: string[];
  limits: {
    maxCards: number;
    maxCustomers: number;
  };
}

export interface SubscriptionStatus {
  plan: 'free' | 'starter' | 'pro';
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodEnd: string;
  customerId?: string;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// QR Code types
export interface QRCodeData {
  cardId: string;
  merchantId: string;
  timestamp: number;
  signature: string;
}

// Admin types
export interface AdminStats {
  totalMerchants: number;
  activeMerchants: number;
  totalRevenue: number;
  newMerchantsThisMonth: number;
}

export interface MerchantWithStats extends User {
  cardCount: number;
  customerCount: number;
  totalScans: number;
  subscriptionStatus: SubscriptionStatus;
}

// Form types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface SignupFormData extends LoginFormData {
  name?: string;
  confirmPassword: string;
}

export interface CardFormData {
  title: string;
  requiredStamps: number;
}

export interface CustomerIdentification {
  type: 'phone' | 'email' | 'anonymous';
  value: string;
}

// Error types
export interface ApiError {
  message: string;
  code?: string;
  field?: string;
}

export interface ValidationError {
  field: string;
  message: string;
}

// Notification types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}