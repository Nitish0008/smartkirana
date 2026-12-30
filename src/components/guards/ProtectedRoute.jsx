import { useAuth } from '../../auth/AuthContext'

export function ProtectedRoute({ children, fallback }) {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) {
    return fallback || null
  }
  return children
}
