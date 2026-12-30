import './App.css'
import { AuthProvider } from './auth/AuthContext'
import { PWAInstallBanner } from './components/common/PWAInstallBanner'
import { AppRoutes } from './routes/AppRoutes'

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
      <PWAInstallBanner />
    </AuthProvider>
  )
}

export default App
