import { Routes, Route } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { useAuthStore } from '@stores/authStore'
import Layout from '@components/Layout'
import ProtectedRoute from '@components/ProtectedRoute'
import LoadingSpinner from '@components/LoadingSpinner'

// Public pages
const LandingPage = lazy(() => import('@pages/LandingPage'))
const LoginPage = lazy(() => import('@pages/LoginPage'))
const SignupPage = lazy(() => import('@pages/SignupPage'))
const ScanPage = lazy(() => import('@pages/ScanPage'))

// Merchant dashboard pages
const MerchantDashboard = lazy(() => import('@pages/merchant/Dashboard'))
const CreateCardPage = lazy(() => import('@pages/merchant/CreateCard'))
const CardsPage = lazy(() => import('@pages/merchant/Cards'))
const CustomersPage = lazy(() => import('@pages/merchant/Customers'))
const AnalyticsPage = lazy(() => import('@pages/merchant/Analytics'))
const SettingsPage = lazy(() => import('@pages/merchant/Settings'))
const BillingPage = lazy(() => import('@pages/merchant/Billing'))

// Admin pages
const AdminLoginPage = lazy(() => import('@pages/admin/Login'))
const AdminDashboard = lazy(() => import('@pages/admin/Dashboard'))
const AdminMerchantsPage = lazy(() => import('@pages/admin/Merchants'))
const AdminCustomersPage = lazy(() => import('@pages/admin/Customers'))
const AdminRevenuePage = lazy(() => import('@pages/admin/Revenue'))

function App() {
  const { user } = useAuthStore()

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/scan/:cardId" element={<ScanPage />} />

        {/* Merchant routes */}
        <Route
          path="/merchant/*"
          element={
            <ProtectedRoute
              isAllowed={!!user && user.role !== 'admin'}
              redirectPath="/login"
            >
              <Layout>
                <Routes>
                  <Route index element={<MerchantDashboard />} />
                  <Route path="dashboard" element={<MerchantDashboard />} />
                  <Route path="cards" element={<CardsPage />} />
                  <Route path="cards/create" element={<CreateCardPage />} />
                  <Route path="customers" element={<CustomersPage />} />
                  <Route path="analytics" element={<AnalyticsPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="billing" element={<BillingPage />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Admin routes */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute
              isAllowed={!!user && user.role === 'admin'}
              redirectPath="/admin/login"
            >
              <Layout>
                <Routes>
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="merchants" element={<AdminMerchantsPage />} />
                  <Route path="customers/:merchantId" element={<AdminCustomersPage />} />
                  <Route path="revenue" element={<AdminRevenuePage />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* 404 route */}
        <Route path="*" element={<div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
            <p className="text-xl text-gray-600 mb-8">Page not found</p>
            <a href="/" className="btn-primary">Go Home</a>
          </div>
        </div>} />
      </Routes>
    </Suspense>
  )
}

export default App