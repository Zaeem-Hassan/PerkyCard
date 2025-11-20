import { Navigate } from 'react-router-dom'

interface ProtectedRouteProps {
  children: React.ReactNode
  isAllowed: boolean
  redirectPath?: string
}

export default function ProtectedRoute({
  children,
  isAllowed,
  redirectPath = '/login',
}: ProtectedRouteProps) {
  if (!isAllowed) {
    return <Navigate to={redirectPath} replace />
  }

  return <>{children}</>
}