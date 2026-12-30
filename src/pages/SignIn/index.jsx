import { LoginForm } from './components/LoginForm'
import { useIsDesktopWeb } from '../../hooks/useMediaQuery'
import { AuthMobileLayout } from '../../layouts/auth/AuthMobileLayout'
import { AuthWebLayout } from '../../layouts/auth/AuthWebLayout'

export default function SignInPage({ onLoginSuccess, onGoRegister }) {
  const isDesktopWeb = useIsDesktopWeb()

  if (isDesktopWeb) {
    return (
      <AuthWebLayout
        title="Welcome back"
        subtitle="Sign in with your registered store owner account."
        footer={
          <p>
            Don&apos;t have a store account?{' '}
            <button
              type="button"
              onClick={onGoRegister}
              className="cursor-pointer font-semibold text-green-700 hover:underline"
            >
              Register your store
            </button>
          </p>
        }
      >
        <LoginForm onSuccess={onLoginSuccess} onGoRegister={onGoRegister} />
      </AuthWebLayout>
    )
  }

  return (
    <AuthMobileLayout
      title="Welcome back"
      emoji="👋"
      subtitle="Sign in to manage your store, billing, stock and UPI payments easily."
      showFeatureStrip
    >
      <LoginForm
        isMobile
        onSuccess={onLoginSuccess}
        onGoRegister={onGoRegister}
      />
    </AuthMobileLayout>
  )
}
