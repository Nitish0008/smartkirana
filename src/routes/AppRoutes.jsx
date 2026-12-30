import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import { GuestRoute } from '../components/guards/GuestRoute'
import { ProtectedRoute } from '../components/guards/ProtectedRoute'
import CustomersPage from '../pages/Customers'
import DashboardPage from '../pages/Dashboard'
import ExpensesPage from '../pages/Expenses'
import NewBillPage from '../pages/NewBill'
import NotFound from '../pages/NotFound'
import NotificationsPage from '../pages/Notifications'
import PurchasesPage from '../pages/Purchases'
import RecentBillsPage from '../pages/RecentBills'
import RegisterPage from '../pages/Register'
import ReportsPage from '../pages/Reports'
import SearchPage from '../pages/Search'
import SettingsPage from '../pages/Settings'
import SignInPage from '../pages/SignIn'
import StockPage from '../pages/Stock'
import SuppliersPage from '../pages/Suppliers'

const GUEST_ROUTES = ['/login', '/register']
const PROTECTED_ROUTES = [
  '/dashboard',
  '/bills',
  '/new-bill',
  '/stock',
  '/customers',
  '/suppliers',
  '/purchases',
  '/expenses',
  '/reports',
  '/settings',
  '/notifications',
  '/search',
]

function readRoute() {
  const hash = window.location.hash.replace('#', '')
  if (!hash || hash === '/') return '/login'
  return hash
}

export function AppRoutes() {
  const { isAuthenticated, logout } = useAuth()
  const [route, setRoute] = useState(readRoute)
  const [stockInitialTab, setStockInitialTab] = useState('list')

  const navigate = (nextRoute, options = {}) => {
    if (nextRoute === '/stock') {
      setStockInitialTab(options.tab || 'list')
    }
    window.location.hash = nextRoute
    setRoute(nextRoute)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  useEffect(() => {
    const onHashChange = () => setRoute(readRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (isAuthenticated && GUEST_ROUTES.includes(route)) {
      navigate('/dashboard')
    } else if (!isAuthenticated && PROTECTED_ROUTES.includes(route)) {
      navigate('/login')
    }
  }, [isAuthenticated, route])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (route === '/register') {
    return (
      <GuestRoute fallback={<DashboardPage onNavigate={navigate} onLogout={handleLogout} />}>
        <RegisterPage
          onRegisterSuccess={() => navigate('/login')}
          onGoLogin={() => navigate('/login')}
        />
      </GuestRoute>
    )
  }

  if (route === '/login') {
    return (
      <GuestRoute fallback={<DashboardPage onNavigate={navigate} onLogout={handleLogout} />}>
        <SignInPage
          onLoginSuccess={() => navigate('/dashboard')}
          onGoRegister={() => navigate('/register')}
        />
      </GuestRoute>
    )
  }

  if (route === '/dashboard') {
    return (
      <ProtectedRoute
        fallback={
          <SignInPage
            onLoginSuccess={() => navigate('/dashboard')}
            onGoRegister={() => navigate('/register')}
          />
        }
      >
        <DashboardPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/new-bill') {
    return (
      <ProtectedRoute>
        <NewBillPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/bills') {
    return (
      <ProtectedRoute>
        <RecentBillsPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/customers') {
    return (
      <ProtectedRoute>
        <CustomersPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/suppliers') {
    return (
      <ProtectedRoute>
        <SuppliersPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/purchases') {
    return (
      <ProtectedRoute>
        <PurchasesPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/expenses') {
    return (
      <ProtectedRoute>
        <ExpensesPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/reports') {
    return (
      <ProtectedRoute>
        <ReportsPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/settings') {
    return (
      <ProtectedRoute>
        <SettingsPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/notifications') {
    return (
      <ProtectedRoute>
        <NotificationsPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/search') {
    return (
      <ProtectedRoute>
        <SearchPage onNavigate={navigate} onLogout={handleLogout} />
      </ProtectedRoute>
    )
  }

  if (route === '/stock') {
    return (
      <ProtectedRoute>
        <StockPage
          initialTab={stockInitialTab}
          onNavigate={navigate}
          onLogout={handleLogout}
        />
      </ProtectedRoute>
    )
  }

  return (
    <NotFound onGoHome={() => navigate(isAuthenticated ? '/dashboard' : '/login')} />
  )
}
