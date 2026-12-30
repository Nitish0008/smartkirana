import { useAuth } from '../../auth/AuthContext'

export function GuestRoute({ children, fallback }) {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) {
    return fallback || null
  }
  return children
}
